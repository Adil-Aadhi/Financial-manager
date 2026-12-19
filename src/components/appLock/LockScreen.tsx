"use client";

import { useEffect, useState, useTransition } from "react";
import { Fingerprint, LogOut } from "lucide-react";
import { BrandMark } from "@/components/auth/BrandLogo";
import { Alert } from "@/components/ui/Alert";
import { AuroraBackground } from "@/components/ui/AuroraBackground";
import { Button } from "@/components/ui/Button";
import { OtpInput } from "@/components/ui/OtpInput";
import { attemptsLeft, isRecoveryRequired, PIN_LENGTH, remainingDelayMs } from "@/lib/appLock/policy";
import { attemptPin, readLockRecord, recordDeviceUnlock, type LockRecordResult } from "@/lib/appLock/store";
import { assertPlatformCredential, isPlatformAuthAvailable } from "@/lib/appLock/webauthn";
import { setActiveOwnerId } from "@/lib/offline/activeOwner";
import { clearPrivateRouteCache } from "@/lib/offline/privacy";
import { coordinateSignOut } from "@/lib/offline/signOutCoordinator";
import { createClient } from "@/lib/supabase/client";

export const RECOVERY_REQUIRED_MESSAGE =
  "Too many incorrect attempts. MPIN recovery through your registered email will be available soon.";
const DAMAGED_MESSAGE =
  "App Lock data on this device can't be read. MPIN recovery through your registered email will be available soon.";

function formatWait(ms: number) {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** The privacy cover shown while the app is in the background, before it locks. */
export function PrivacyCover() {
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <AuroraBackground />
      <BrandMark size="xl" />
    </div>
  );
}

export function LockScreen({ ownerId, onUnlocked }: { ownerId: string; onUnlocked: () => void }) {
  const [lock, setLock] = useState<LockRecordResult>(() => readLockRecord(ownerId));
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [deviceUnlock, setDeviceUnlock] = useState(false);
  const [signingOut, startSignOut] = useTransition();

  const record = lock.status === "ok" ? lock.record : null;
  const recovery = !record || isRecoveryRequired(record);
  const wait = record ? remainingDelayMs(record, now) : 0;

  useEffect(() => {
    void isPlatformAuthAvailable().then(setDeviceUnlock);
  }, []);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [wait]);

  const submit = async (value: string) => {
    if (checking || value.length !== PIN_LENGTH) return;
    setChecking(true);
    setError(null);
    const result = await attemptPin(ownerId, value);
    setChecking(false);
    setPin("");
    setNow(Date.now());
    setLock(readLockRecord(ownerId));
    if (result.status === "ok") return onUnlocked();
    if (result.status === "wrong") {
      const left = attemptsLeft(result.record);
      setError(`Incorrect MPIN. ${left} attempt${left === 1 ? "" : "s"} left.`);
    }
  };

  const unlockWithDevice = async () => {
    if (!record?.webauthn) return;
    setError(null);
    const result = await assertPlatformCredential(record.webauthn.credentialId);
    if (result === "ok" && recordDeviceUnlock(ownerId)) return onUnlocked();
    setLock(readLockRecord(ownerId));
    setError(result === "cancelled" ? "Face ID was cancelled. Enter your MPIN." : "Couldn't unlock with Face ID. Enter your MPIN.");
  };

  const signOut = () =>
    startSignOut(async () => {
      // Keep Data sign-out: the lock and every local record stay on this device.
      await coordinateSignOut({
        clearActiveOwner: () => setActiveOwnerId(null),
        clearPrivateCache: clearPrivateRouteCache,
        signOutBrowser: () => createClient().auth.signOut({ scope: "local" }),
        navigateToLogin: () => window.location.replace("/login"),
      });
    });

  return (
    <div className="relative flex min-h-dvh items-center justify-center px-4 py-[max(2rem,env(safe-area-inset-top))]">
      <AuroraBackground />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-lock-title"
        className="glass-strong glass-edge w-full max-w-sm animate-rise rounded-3xl p-6 text-center sm:p-8"
      >
        <div className="flex justify-center">
          <BrandMark size="lg" />
        </div>
        <h1 id="app-lock-title" className="mt-5 text-[22px] font-semibold tracking-tight text-fg">
          {recovery ? "App locked" : "Enter MPIN"}
        </h1>

        {recovery ? (
          <Alert variant="warning" className="mt-5 text-left">
            {record ? RECOVERY_REQUIRED_MESSAGE : DAMAGED_MESSAGE}
          </Alert>
        ) : (
          <form
            className="mt-5 space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              void submit(pin);
            }}
          >
            <OtpInput
              mask
              label="MPIN digit"
              value={pin}
              onChange={(value) => {
                setPin(value);
                setError(null);
                if (value.length === PIN_LENGTH) void submit(value);
              }}
              disabled={checking || wait > 0}
              hasError={!!error}
            />
            <p className="min-h-5 text-sm text-fg-muted" role="status" aria-live="polite">
              {checking
                ? "Checking…"
                : wait > 0
                  ? `Too many attempts. Try again in ${formatWait(wait)}.`
                  : error}
            </p>
            {record?.webauthn && deviceUnlock && (
              <Button
                type="button"
                variant="secondary"
                size="lg"
                className="w-full"
                leftIcon={<Fingerprint className="h-4 w-4" />}
                onClick={() => void unlockWithDevice()}
              >
                Unlock with Face ID
              </Button>
            )}
          </form>
        )}

        <Button
          type="button"
          variant="ghost"
          className="mt-4 w-full"
          isLoading={signingOut}
          leftIcon={<LogOut className="h-4 w-4" />}
          onClick={signOut}
        >
          Sign out
        </Button>
        <p className="mt-1 text-xs text-fg-subtle">Your data stays on this device.</p>
      </section>
    </div>
  );
}
