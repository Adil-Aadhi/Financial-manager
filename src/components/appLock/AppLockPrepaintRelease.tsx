"use client";

import { useEffect } from "react";

/** Server-rendered by AppLockGate, so it is in the HTML before hydration. */
export const APP_LOCK_GATE_MARKER = "data-app-lock-gate";

/**
 * The pre-paint script hides the page whenever a lock might apply. Pages without a gate (the
 * offline fallback, not-found pages) have no owner to unlock, so once the whole document has
 * loaded, unhide them. Waiting for "load" means streamed HTML containing a gate has arrived.
 */
export function AppLockPrepaintRelease() {
  useEffect(() => {
    const release = () => {
      if (!document.querySelector(`[${APP_LOCK_GATE_MARKER}]`)) {
        document.documentElement.removeAttribute("data-app-lock");
      }
    };
    if (document.readyState === "complete") release();
    else window.addEventListener("load", release, { once: true });
    return () => window.removeEventListener("load", release);
  }, []);

  return null;
}
