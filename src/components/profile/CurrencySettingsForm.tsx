"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { SupportedCurrency, Profile } from "@/lib/supabase/profile";
import { updateProfile } from "@/app/actions/profile";
import { markOfflineDataStale } from "@/lib/offline/bootstrap";
import { useOnlineStatus } from "@/lib/offline/useOnlineStatus";
import { toastSaved } from "@/lib/toast";

const CURRENCIES: { code: SupportedCurrency; symbol: string; label: string }[] = [
  { code: "INR", symbol: "₹", label: "Indian Rupee" },
  { code: "USD", symbol: "$", label: "US Dollar" },
  { code: "AED", symbol: "د.إ", label: "UAE Dirham" },
];

/** Default currency selector (moved from the Profile form). Saves only profiles.default_currency. */
export function CurrencySettingsForm({ initialProfile }: { initialProfile: Profile; userEmail: string }) {
  const router = useRouter();
  const isOnline = useOnlineStatus();
  const [isPending, startTransition] = useTransition();

  const [defaultCurrency, setDefaultCurrency] = useState<SupportedCurrency>(
    initialProfile.default_currency || "USD"
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!isOnline) {
      setErrorMessage("Connect to the internet to save currency changes.");
      return;
    }

    startTransition(async () => {
      const res = await updateProfile({ defaultCurrency });
      if (!res.success) {
        setErrorMessage(res.error || "Failed to update currency.");
      } else {
        markOfflineDataStale();
        toastSaved("Currency saved");
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {errorMessage && (
        <Alert variant="error" onClose={() => setErrorMessage(null)}>
          {errorMessage}
        </Alert>
      )}
      {!isOnline && (
        <Alert variant="info">
          Your saved currency is available offline. Currency changes require an internet connection.
        </Alert>
      )}

      <fieldset className="space-y-1.5">
        <legend className="mb-1.5 text-[13px] font-medium text-fg-muted">Default currency</legend>
        <div className="grid grid-cols-3 gap-2">
          {CURRENCIES.map((c) => {
            const selected = defaultCurrency === c.code;
            return (
              <button
                key={c.code}
                type="button"
                aria-pressed={selected}
                onClick={() => setDefaultCurrency(c.code)}
                disabled={isPending || !isOnline}
                title={c.label}
                className={cn(
                  "relative flex h-16 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border transition-all disabled:cursor-not-allowed",
                  selected
                    ? "border-accent/60 bg-accent/10 text-fg ring-4 ring-accent/10"
                    : "border-line bg-glass-input text-fg-muted hover:border-line-strong hover:text-fg"
                )}
              >
                {selected && (
                  <Check className="absolute right-2 top-2 h-3.5 w-3.5 text-accent" strokeWidth={3} />
                )}
                <span className="text-base font-semibold">{c.symbol}</span>
                <span className="font-mono text-[11px] font-semibold">{c.code}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <Button
        type="submit"
        size="lg"
        isLoading={isPending}
        disabled={!isOnline}
        className="w-full sm:w-auto"
      >
        {isPending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
