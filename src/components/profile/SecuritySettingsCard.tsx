"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Fingerprint, KeyRound, LockKeyhole } from "lucide-react";
import { useAuthenticatedApp } from "@/components/auth/AuthenticatedAppProvider";
import { RECOVERY_REQUIRED_MESSAGE } from "@/components/appLock/LockScreen";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { OtpInput } from "@/components/ui/OtpInput";
import { hashPin } from "@/lib/appLock/pin";
import { applySuccess, attemptsLeft, isRecoveryRequired, PIN_LENGTH, remainingDelayMs } from "@/lib/appLock/policy";
import {
  APP_LOCK_CHANGED_EVENT,
  LOCK_RECORD_PREFIX,
  attemptPin,
  newLockRecord,
  readLockRecord,
  removeLockRecord,
  setLockCredential,
  writeLockRecord,
  writeUnlockSession,
} from "@/lib/appLock/store";
import { isPlatformAuthAvailable, registerPlatformCredential } from "@/lib/appLock/webauthn";
import { toastSaved } from "@/lib/toast";

type Flow = "enable" | "change" | "disable";
type Step = "current" | "new" | "confirm" | "faceid";

const STEPS: Record<Flow, Step[]> = {
  enable: ["new", "confirm"],
  change: ["current", "new", "confirm"],
  disable: ["current"],
};

const PROMPTS: Record<Step, string> = {
  current: "Enter your current MPIN.",
  new: "Choose a 6-digit MPIN.",
  confirm: "Enter the same MPIN again.",
  faceid: "",
};

const TITLES: Record<Flow, string> = {
  enable: "Turn on App Lock",
  change: "Change MPIN",
  disable: "Turn off App Lock",
};

function subscribe(listener: () => void) {
  window.addEventListener(APP_LOCK_CHANGED_EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(APP_LOCK_CHANGED_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

/** Raw stored string, so the snapshot is stable between renders. */
function useLockRecordRaw(ownerId: string) {
  return useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(LOCK_RECORD_PREFIX + ownerId);
      } catch {
        return null;
      }
    },
    () => null
  );
}

export function SecuritySettingsCard() {
  const { id: ownerId, email } = useAuthenticatedApp();
  const raw = useLockRecordRaw(ownerId);
  // `raw` changes whenever the record does; parsing reads the same key again.
  const lock = raw === null ? ({ status: "none" } as const) : readLockRecord(ownerId);
  const record = lock.status === "ok" ? lock.record : null;

  const [deviceUnlock, setDeviceUnlock] = useState(false);
  const [flow, setFlow] = useState<Flow | null>(null);
  const [faceBusy, setFaceBusy] = useState(false);
  const [faceError, setFaceError] = useState<string | null>(null);

  useEffect(() => {
    void isPlatformAuthAvailable().then(setDeviceUnlock);
  }, []);

  const setUpFaceId = async () => {
    setFaceBusy(true);
    setFaceError(null);
    try {
      const credentialId = await registerPlatformCredential(email, record?.webauthn?.credentialId);
      if (!setLockCredential(ownerId, credentialId)) return;
      toastSaved("Face ID turned on");
      setFlow(null);
    } catch (error) {
      setFaceError(error instanceof Error ? error.message : "This device couldn't set up Face ID.");
    } finally {
      setFaceBusy(false);
    }
  };

  const removeFaceId = () => {
    if (setLockCredential(ownerId, null)) toastSaved("Face ID turned off");
  };

  return (
    <Card title="Security & Privacy">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-fg">App Lock</p>
            <p className="text-xs text-fg-subtle">
              {lock.status === "none"
                ? "Ask for a 6-digit MPIN when you open the app on this device."
                : "On for this device. Locks 30 seconds after you leave the app."}
            </p>
          </div>
          {lock.status === "none" ? (
            <Button size="sm" leftIcon={<LockKeyhole className="h-4 w-4" />} onClick={() => setFlow("enable")}>
              Turn on
            </Button>
          ) : (
            record && !isRecoveryRequired(record) && (
              <Button size="sm" variant="ghost" onClick={() => setFlow("disable")}>
                Turn off
              </Button>
            )
          )}
        </div>

        {lock.status !== "none" && (!record || isRecoveryRequired(record)) && (
          <Alert variant="warning">{record ? RECOVERY_REQUIRED_MESSAGE : "App Lock data on this device can't be read."}</Alert>
        )}

        {record && !isRecoveryRequired(record) && (
          <>
            <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-fg">Face ID</p>
                <p className="text-xs text-fg-subtle">
                  {!deviceUnlock
                    ? "Not available on this device. Use your MPIN."
                    : record.webauthn
                      ? "On. Your device may ask for its passcode instead. MPIN still works."
                      : "Unlock with Face ID. MPIN always works too."}
                </p>
              </div>
              {deviceUnlock &&
                (record.webauthn ? (
                  <Button size="sm" variant="ghost" onClick={removeFaceId}>
                    Turn off
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    isLoading={faceBusy}
                    leftIcon={<Fingerprint className="h-4 w-4" />}
                    onClick={() => void setUpFaceId()}
                  >
                    Set up
                  </Button>
                ))}
            </div>
            {faceError && !flow && <Alert variant="error">{faceError}</Alert>}

            <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
              <p className="text-sm font-medium text-fg">MPIN</p>
              <Button size="sm" variant="ghost" leftIcon={<KeyRound className="h-4 w-4" />} onClick={() => setFlow("change")}>
                Change
              </Button>
            </div>
          </>
        )}

        <p className="text-xs text-fg-subtle">
          App Lock hides the app on this device. It doesn&apos;t encrypt data saved on the device.
        </p>
      </div>

      {flow && (
        <PinFlowModal
          key={flow}
          flow={flow}
          ownerId={ownerId}
          offerFaceId={deviceUnlock}
          faceBusy={faceBusy}
          faceError={faceError}
          onSetUpFaceId={() => void setUpFaceId()}
          onClose={() => {
            setFlow(null);
            setFaceError(null);
          }}
        />
      )}
    </Card>
  );
}

function PinFlowModal({
  flow,
  ownerId,
  offerFaceId,
  faceBusy,
  faceError,
  onSetUpFaceId,
  onClose,
}: {
  flow: Flow;
  ownerId: string;
  offerFaceId: boolean;
  faceBusy: boolean;
  faceError: string | null;
  onSetUpFaceId: () => void;
  onClose: () => void;
}) {
  const [step, setStep] = useState<Step>(STEPS[flow][0]);
  const [pin, setPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const next = () => {
    const steps = STEPS[flow];
    setStep(steps[steps.indexOf(step) + 1]);
    setPin("");
  };

  const finish = async (confirmedPin: string) => {
    const now = Date.now();
    if (flow === "disable") {
      removeLockRecord(ownerId);
      toastSaved("App Lock turned off");
      return onClose();
    }
    const pinHash = await hashPin(confirmedPin);
    if (flow === "enable") {
      // Unlock session first: the user is already in the app, so turning the lock on doesn't lock it.
      writeUnlockSession({ ownerId, unlockedAt: now, lastActiveAt: now, hiddenAt: null });
      writeLockRecord(newLockRecord(ownerId, pinHash, now));
      toastSaved("App Lock turned on");
      if (offerFaceId) {
        setStep("faceid");
        return;
      }
      return onClose();
    }
    const latest = readLockRecord(ownerId);
    if (latest.status !== "ok") return onClose();
    // Changing the MPIN keeps the Face ID enrolment.
    writeLockRecord({ ...applySuccess(latest.record), pin: pinHash, updatedAt: now });
    toastSaved("MPIN changed");
    onClose();
  };

  const submit = async (value: string) => {
    if (busy || value.length !== PIN_LENGTH) return;
    setError(null);
    if (step === "new") {
      setNewPin(value);
      return next();
    }
    setBusy(true);
    try {
      if (step === "current") {
        const result = await attemptPin(ownerId, value);
        setPin("");
        if (result.status === "recovery") return setError(RECOVERY_REQUIRED_MESSAGE);
        if (result.status === "delayed") {
          const seconds = Math.ceil(remainingDelayMs(result.record, Date.now()) / 1000);
          return setError(`Too many attempts. Try again in ${seconds} seconds.`);
        }
        if (result.status === "wrong") {
          const left = attemptsLeft(result.record);
          return setError(`Incorrect MPIN. ${left} attempt${left === 1 ? "" : "s"} left.`);
        }
        if (flow === "disable") return await finish(value);
        return next();
      }
      if (step === "confirm") {
        if (value !== newPin) {
          setPin("");
          setNewPin("");
          setStep("new");
          return setError("The MPINs didn't match. Choose your MPIN again.");
        }
        await finish(value);
      }
    } catch (err) {
      setPin("");
      setError(err instanceof Error ? err.message : "Couldn't save your MPIN. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal isOpen onClose={() => !busy && onClose()} title={step === "faceid" ? "Face ID" : TITLES[flow]} size="sm">
      {step === "faceid" ? (
        <div className="space-y-4">
          <p className="text-sm text-fg-muted">Unlock with Face ID too? Your MPIN always works as a fallback.</p>
          {faceError && <Alert variant="error">{faceError}</Alert>}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={onClose} disabled={faceBusy}>
              Not now
            </Button>
            <Button leftIcon={<Fingerprint className="h-4 w-4" />} isLoading={faceBusy} onClick={onSetUpFaceId}>
              Set up Face ID
            </Button>
          </div>
        </div>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void submit(pin);
          }}
        >
          <p className="text-center text-sm text-fg-muted">{PROMPTS[step]}</p>
          <OtpInput
            key={step}
            mask
            label="MPIN digit"
            value={pin}
            onChange={(value) => {
              setPin(value);
              setError(null);
              if (value.length === PIN_LENGTH) void submit(value);
            }}
            disabled={busy}
            hasError={!!error}
          />
          <p className="min-h-5 text-center text-sm text-fg-muted" role="status" aria-live="polite">
            {busy ? (step === "current" ? "Checking…" : "Saving…") : error}
          </p>
        </form>
      )}
    </Modal>
  );
}
