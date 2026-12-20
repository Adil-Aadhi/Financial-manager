"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useAuthenticatedApp } from "@/components/auth/AuthenticatedAppProvider";
import { LockScreen, PrivacyCover } from "@/components/appLock/LockScreen";
import { APP_LOCK_GATE_MARKER } from "@/components/appLock/AppLockPrepaintRelease";
import { HEARTBEAT_MS, isRecoveryRequired, isSessionValid } from "@/lib/appLock/policy";
import {
  APP_LOCK_CHANGED_EVENT,
  clearUnlockSession,
  readLockRecord,
  readUnlockSession,
  syncLockOwner,
  writeUnlockSession,
} from "@/lib/appLock/store";

type Mode = "disabled" | "unlocked" | "privacy" | "locked";

/**
 * App Lock gate for signed-in pages. It only covers the screen: it never signs out, never touches
 * Supabase cookies or token refresh, and leaves sync and offline data alone.
 *
 * - Cold launch: no unlock in sessionStorage, so it starts locked (the pre-paint script already
 *   hid the page).
 * - Background: the privacy cover goes up at once; returning after 30s or more locks. Elapsed time
 *   is checked on return because iOS suspends timers in the background.
 * - Reloads (service worker update, offline page loads) keep an unlock less than 30s old.
 */
export function AppLockGate() {
  const { id: ownerId } = useAuthenticatedApp();
  const [mode, setMode] = useState<Mode>("disabled");
  const modeRef = useRef<Mode>("disabled");

  const apply = useCallback((next: Mode) => {
    modeRef.current = next;
    // Set on the DOM synchronously so the cover is up before React re-renders.
    if (next === "locked" || next === "privacy") document.documentElement.setAttribute("data-app-lock", next);
    else document.documentElement.removeAttribute("data-app-lock");
    setMode(next);
  }, []);

  const evaluate = useCallback(() => {
    const lock = readLockRecord(ownerId);
    syncLockOwner(ownerId, lock.status !== "none");
    if (lock.status === "none") return apply("disabled");

    const now = Date.now();
    const session = readUnlockSession();
    if (lock.status === "ok" && !isRecoveryRequired(lock.record) && session && isSessionValid(session, ownerId, now)) {
      writeUnlockSession({ ...session, hiddenAt: null, lastActiveAt: now });
      return apply("unlocked");
    }
    clearUnlockSession();
    apply("locked");
  }, [ownerId, apply]);

  const unlocked = useCallback(() => {
    const now = Date.now();
    writeUnlockSession({ ownerId, unlockedAt: now, lastActiveAt: now, hiddenAt: null });
    apply("unlocked");
  }, [ownerId, apply]);

  // Layout effect: on client-side entry (e.g. after sign-in) this runs before the page paints.
  useLayoutEffect(() => {
    // Lock state lives in browser storage, which the server render can't read; sync it before paint.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    evaluate();
    return () => document.documentElement.removeAttribute("data-app-lock");
  }, [evaluate]);

  useEffect(() => {
    const goHidden = () => {
      if (modeRef.current !== "unlocked") return;
      const session = readUnlockSession();
      if (session?.ownerId === ownerId) {
        writeUnlockSession({ ...session, hiddenAt: session.hiddenAt ?? Date.now() });
      }
      apply("privacy");
    };
    const goVisible = () => {
      if (modeRef.current === "privacy" || modeRef.current === "unlocked") evaluate();
    };
    const onVisibility = () => (document.visibilityState === "hidden" ? goHidden() : goVisible());
    const onPageShow = () => {
      if (document.visibilityState === "visible") goVisible();
    };
    const heartbeat = window.setInterval(() => {
      if (modeRef.current !== "unlocked" || document.visibilityState !== "visible") return;
      const session = readUnlockSession();
      if (session?.ownerId === ownerId) writeUnlockSession({ ...session, lastActiveAt: Date.now() });
    }, HEARTBEAT_MS);

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", goHidden);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener(APP_LOCK_CHANGED_EVENT, evaluate);
    return () => {
      window.clearInterval(heartbeat);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", goHidden);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener(APP_LOCK_CHANGED_EVENT, evaluate);
    };
  }, [ownerId, apply, evaluate]);

  return (
    <>
      <span {...{ [APP_LOCK_GATE_MARKER]: "" }} hidden />
      {(mode === "locked" || mode === "privacy") &&
        createPortal(
          <div data-app-lock-layer="" className="fixed inset-0 z-[95] isolate overflow-y-auto bg-canvas text-fg">
            {mode === "privacy" ? <PrivacyCover /> : <LockScreen key={ownerId} ownerId={ownerId} onUnlocked={unlocked} />}
          </div>,
          document.body
        )}
    </>
  );
}
