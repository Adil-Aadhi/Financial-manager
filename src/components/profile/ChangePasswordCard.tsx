"use client";

import { useState, type FormEvent } from "react";
import { KeyRound } from "lucide-react";
import { changePasswordAction } from "@/app/actions/changePassword";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { PasswordStrength } from "@/components/ui/PasswordStrength";
import { MIN_PASSWORD_LENGTH, validatePasswordChange, type PasswordField } from "@/lib/auth/changePassword";
import { toastSaved } from "@/lib/toast";

type Values = Record<PasswordField, string>;
const EMPTY: Values = { currentPassword: "", newPassword: "", confirmPassword: "" };

export function ChangePasswordCard() {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Values>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const close = () => {
    if (busy) return;
    setOpen(false);
    // Clear the passwords from memory once the sheet is closed.
    setValues(EMPTY);
    setErrors({});
    setFormError(null);
  };

  const field = (name: PasswordField) => ({
    value: values[name],
    error: errors[name],
    disabled: busy,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      setValues((prev) => ({ ...prev, [name]: value }));
      setErrors((prev) => ({ ...prev, [name]: undefined }));
      setFormError(null);
    },
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const inline = validatePasswordChange(values.currentPassword, values.newPassword, values.confirmPassword);
    if (Object.keys(inline).length) return setErrors(inline);
    if (!navigator.onLine) return setFormError("You're offline. Connect to the internet to change your password.");

    setBusy(true);
    setFormError(null);
    try {
      const result = await changePasswordAction(values.currentPassword, values.newPassword, values.confirmPassword);
      if (result.status === "ok") {
        setBusy(false);
        setOpen(false);
        setValues(EMPTY);
        toastSaved("Password changed.");
        return;
      }
      if (result.status === "invalid") setErrors({ [result.field]: result.message });
      else setFormError(result.message);
    } catch {
      setFormError("Couldn't reach the server. Check your connection and try again.");
    }
    setBusy(false);
  };

  return (
    <Card title="Account">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-fg">Password</p>
          <p className="text-xs text-fg-subtle">Change the password you sign in with.</p>
        </div>
        <Button size="sm" variant="ghost" leftIcon={<KeyRound className="h-4 w-4" />} onClick={() => setOpen(true)}>
          Change
        </Button>
      </div>

      <Modal isOpen={open} onClose={close} title="Change password" size="sm">
        <form onSubmit={submit} noValidate className="space-y-5">
          {formError && <Alert variant="error">{formError}</Alert>}
          <div className="space-y-2">
            <PasswordInput
              label="Current password"
              id="change-current-password"
              name="currentPassword"
              autoComplete="current-password"
              autoFocus
              {...field("currentPassword")}
            />
            <p className="text-xs text-fg-subtle">
              Don&apos;t remember your current password? Sign out and use Forgot Password on the login screen to reset it.
            </p>
          </div>
          <div className="space-y-2.5">
            <PasswordInput
              label="New password"
              id="change-new-password"
              name="newPassword"
              autoComplete="new-password"
              placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
              {...field("newPassword")}
            />
            <PasswordStrength password={values.newPassword} />
          </div>
          <PasswordInput
            label="Confirm new password"
            id="change-confirm-password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Re-enter password"
            {...field("confirmPassword")}
          />
          <div className="flex gap-3">
            <Button type="button" variant="ghost" className="flex-1" onClick={close} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" isLoading={busy} disabled={busy}>
              Change password
            </Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
}
