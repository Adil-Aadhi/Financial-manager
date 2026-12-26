import type { SupportedCurrency } from "@/lib/supabase/profile";

const LOCALE: Record<SupportedCurrency, string> = {
  INR: "en-IN",
  USD: "en-US",
  AED: "en-AE",
};

/** Building a formatter is far slower than using one, and lists format hundreds of amounts. */
const formatters = new Map<string, Intl.NumberFormat>();

function moneyFormatter(currency: SupportedCurrency, compact: boolean) {
  const key = `${currency}:${compact}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(LOCALE[currency] ?? "en-US", {
      style: "currency",
      currency,
      notation: compact ? "compact" : "standard",
      minimumFractionDigits: compact ? 0 : 2,
      maximumFractionDigits: compact ? 1 : 2,
    });
    formatters.set(key, formatter);
  }
  return formatter;
}

/** Format an amount in the user's currency, e.g. ₹1,25,000.00 / $1,250.00 / AED 1,250.00 */
export function formatMoney(amount: number, currency: SupportedCurrency, opts?: { compact?: boolean }) {
  return moneyFormatter(currency, opts?.compact ?? false).format(amount);
}

export function initialsOf(nameOrEmail: string) {
  const parts = nameOrEmail.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (parts[0]?.[0] ?? "U").toUpperCase();
}
