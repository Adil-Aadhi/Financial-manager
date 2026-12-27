"use client";

import React, { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { setMonthLimitAction } from "@/app/actions/budget";
import { AmountField } from "@/components/dailyBudget/DailyBudgetModals";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { validateBudgetAmount } from "@/lib/budget";
import { formatMonthLabel } from "@/lib/dailyBudget";
import { formatMoney } from "@/lib/format";
import { markOfflineDataStale } from "@/lib/offline/bootstrap";
import { runMutation, setMonthLimitLocally } from "@/lib/offline/mutations";
import { useOnlineStatus } from "@/lib/offline/useOnlineStatus";
import type { SupportedCurrency } from "@/lib/supabase/profile";
import { toastSaved } from "@/lib/toast";

/** Adds, corrects or removes the limit of one past month. The current limit is never changed. */
export function MonthLimitModal({
  month,
  limit,
  nextAmount,
  currency,
  onClose,
}: {
  month: string;
  limit: number | null;
  /** See followingMonthLimit: what the next month keeps when it has no limit of its own. */
  nextAmount: number | null | undefined;
  currency: SupportedCurrency;
  onClose: () => void;
}) {
  const isOnline = useOnlineStatus();
  const [amount, setAmount] = useState(limit === null ? "" : String(limit));
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const [isPending, startTransition] = useTransition();
  const label = formatMonthLabel(month);

  const save = (value: number | null) => {
    if (isPending) return;
    setError(null);
    startTransition(async () => {
      const result = await runMutation({
        local: (ownerId) => setMonthLimitLocally(ownerId, month, value),
        remote: () => setMonthLimitAction({ month, amount: value, nextAmount }),
      });
      if (!result.success) {
        setError(result.error ?? "Unable to save this limit.");
        setConfirmingRemove(false);
        return;
      }
      onClose();
      toastSaved(value === null ? "Limit removed" : "Limit saved", result.queued);
      if (!result.queued) markOfflineDataStale(["monthly-budget"]);
    });
  };

  if (confirmingRemove && limit !== null) {
    return (
      <Modal
        isOpen
        onClose={onClose}
        title={`Remove the ${label} limit?`}
        description="Your spending stays. Other months keep their limits."
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-danger/25 bg-danger/8 p-3.5">
            <span className="text-sm font-medium text-fg-muted">{label}</span>
            <span className="font-money text-base font-bold text-fg">{formatMoney(limit, currency)}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" size="lg" onClick={() => setConfirmingRemove(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button variant="danger" size="lg" onClick={() => save(null)} isLoading={isPending} disabled={isPending}>
              {isPending ? "Removing…" : "Remove"}
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={limit === null ? `Add ${label} limit` : `Edit ${label} limit`}
      description={`Changes ${label} only. Other months keep their limits.`}
      size="sm"
    >
      <form
        noValidate
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (!amount.trim()) return setFieldError("Enter the limit for this month.");
          const value = Number(amount);
          const invalid = validateBudgetAmount(value);
          if (invalid) return setFieldError(invalid);
          save(value);
        }}
      >
        {error && (
          <Alert variant="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        {!isOnline && <Alert variant="info">You are offline. This is saved on this device and syncs later.</Alert>}
        <AmountField
          id="month-limit-amount"
          label={`${label} limit`}
          value={amount}
          onChange={(value) => {
            setAmount(value);
            setFieldError(null);
          }}
          currency={currency}
          error={fieldError}
          disabled={isPending}
        />
        <Button type="submit" size="lg" className="w-full" isLoading={isPending} disabled={isPending}>
          {isPending ? "Saving…" : limit === null ? "Save limit" : "Save changes"}
        </Button>
        {limit !== null && (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setConfirmingRemove(true);
            }}
            disabled={isPending}
            className="mx-auto flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-danger transition-colors hover:bg-danger/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove limit
          </button>
        )}
      </form>
    </Modal>
  );
}
