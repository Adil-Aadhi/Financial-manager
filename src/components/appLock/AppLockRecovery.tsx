"use client";

import { useEffect, useState } from "react";
import { Mail } from "lucide-react";
import { requestAppLockRecoveryCode, verifyAppLockRecoveryCode } from "@/app/actions/appLockRecovery";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { OtpInput } from "@/components/ui/OtpInput";
import { hashPin } from "@/lib/appLock/pin";
import { PIN_LENGTH } from "@/lib/appLock/policy";
import { resetLockAfterRecovery } from "@/lib/appLock/store";
import { toastSaved } from "@/lib/toast";

type Step = "start" | "code" | "new" | "confirm";

const RESEND_COOLDOWN_S = 60;
/** A verified code allows setting a new MPIN for this long, so an unattended screen can't be used later. */
const VERIFIED_WINDOW_MS = 10 * 60_000;
const OFFLINE_MESSAGE = "You're offline. Connect to the internet to recover your MPIN.";
const NETWORK_MESSAGE = "Couldn't reach the server. Check your connection, or sign out and sign in again.";
const WRONG_ACCOUNT_MESSAGE = "This screen belongs to a different account. Sign out and sign in again.";
const SIGNED_OUT_MESSAGE = "Your session has ended. Sign out and sign in again.";

/**
 * MPIN recovery on the lock screen: a code from the existing password-recovery email, checked on
 * the server without touching this browser's session, then a new MPIN. Nothing on the device
 * changes until the new MPIN is confirmed, so cancelling or closing the app keeps recovery required.
 */
export function AppLockRecovery({
  ownerId,
  reason,
  onRecovered,
}: {
  ownerId: string;
  /** Why recovery is required, shown before the code is sent. */
  reason: string;
  onRecovered: () => void;
}) {
  const [step, setStep] = useState<Step>("start");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [value, setValue] = useState("");
  const [newPin, setNewPin] = useState("");
  const [verifiedUntil, setVerifiedUntil] = useState(0);
  const [cooldown, setCooldown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const go = (next: Step, message: string | null = null) => {
    setStep(next);
    setValue("");
    setError(message);
    setInfo(null);
  };

  const sendCode = async () => {
    if (busy || cooldown > 0) return;
    if (!navigator.onLine) return setError(OFFLINE_MESSAGE);
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      const result = await requestAppLockRecoveryCode(ownerId);
      if (result.status === "sent") {
        setMaskedEmail(result.maskedEmail);
        setCooldown(RESEND_COOLDOWN_S);
        if (step === "code") setInfo("New code sent.");
        else go("code");
      } else if (result.status === "rate-limited") {
        setCooldown(RESEND_COOLDOWN_S);
        setError(result.message);
      } else {
        setError(result.status === "wrong-user" ? WRONG_ACCOUNT_MESSAGE : result.status === "auth" ? SIGNED_OUT_MESSAGE : result.message);
      }
    } catch {
      setError(NETWORK_MESSAGE);
    } finally {
      setBusy(false);
    }
  };

  const verifyCode = async (code: string) => {
    if (busy) return;
    if (!navigator.onLine) return setError(OFFLINE_MESSAGE);
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      const result = await verifyAppLockRecoveryCode(ownerId, code);
      if (result.status === "verified") {
        setVerifiedUntil(Date.now() + VERIFIED_WINDOW_MS);
        return go("new");
      }
      setValue("");
      setError(
        result.status === "wrong-user"
          ? WRONG_ACCOUNT_MESSAGE
          : result.status === "auth"
            ? SIGNED_OUT_MESSAGE
            : result.message
      );
    } catch {
      setValue("");
      setError(NETWORK_MESSAGE);
    } finally {
      setBusy(false);
    }
  };

  const savePin = async (confirmed: string) => {
    if (busy) return;
    if (Date.now() > verifiedUntil) return go("start", "Recovery timed out. Request a new code.");
    if (confirmed !== newPin) {
      setNewPin("");
      return go("new", "The MPINs didn't match. Choose your MPIN again.");
    }
    setBusy(true);
    try {
      const saved = resetLockAfterRecovery(ownerId, await hashPin(confirmed));
      if (!saved) return go("start", "App Lock is no longer on for this account.");
      toastSaved("MPIN reset. Set up Face ID again in Settings to use it.");
      onRecovered();
    } catch {
      go("new", "Couldn't save your MPIN. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const onDigits = (next: string) => {
    setValue(next);
    setError(null);
    if (next.length !== PIN_LENGTH) return;
    if (step === "code") void verifyCode(next);
    else if (step === "new") {
      setNewPin(next);
      go("confirm");
    } else if (step === "confirm") void savePin(next);
  };

  const status = (
    <p className="min-h-5 text-sm text-fg-muted" role="status" aria-live="polite">
      {busy ? (step === "code" ? "Checking…" : step === "start" ? "Sending…" : "Saving…") : info}
    </p>
  );

  if (step === "start") {
    return (
      <div className="mt-5 space-y-4 text-left">
        <Alert variant="warning">{reason}</Alert>
        <p className="text-xs text-fg-subtle">
          The code arrives in a password reset email. Your password won&apos;t change.
        </p>
        {error && <Alert variant="error">{error}</Alert>}
        <Button
          type="button"
          size="lg"
          className="w-full"
          isLoading={busy}
          disabled={cooldown > 0}
          leftIcon={<Mail className="h-4 w-4" />}
          onClick={() => void sendCode()}
        >
          {cooldown > 0 ? `Email me a code (${cooldown}s)` : "Email me a code"}
        </Button>
      </div>
    );
  }

  return (
    <form
      className="mt-5 space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onDigits(value);
      }}
    >
      <p className="text-sm text-fg-muted">
        {step === "code"
          ? `Enter the 6-digit code sent to ${maskedEmail}.`
          : step === "new"
            ? "Choose a new 6-digit MPIN."
            : "Enter the same MPIN again."}
      </p>
      <OtpInput
        key={step}
        mask={step !== "code"}
        label={step === "code" ? "Code digit" : "MPIN digit"}
        value={value}
        onChange={onDigits}
        disabled={busy}
        hasError={!!error}
      />
      {error ? <Alert variant="error" className="text-left">{error}</Alert> : status}
      {step === "code" && (
        <div className="flex items-center justify-between gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => go("start")} disabled={busy}>
            Cancel
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => void sendCode()} disabled={busy || cooldown > 0}>
            {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
          </Button>
        </div>
      )}
    </form>
  );
}
