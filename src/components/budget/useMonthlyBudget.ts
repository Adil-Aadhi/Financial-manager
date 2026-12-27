"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { normalizeIncludeInSummary } from "@/lib/accountSummary";
import { groupMonthlySpending, type SpendingEntry } from "@/lib/monthlyBudget";
import { offlineDb } from "@/lib/offline/db";
import { useOfflineRefresh } from "@/lib/offline/useOfflineRefresh";
import type { MonthlyBudgetServerData } from "@/lib/supabase/monthlyBudget";
import type { SupportedCurrency } from "@/lib/supabase/profile";
import { normalizeTransactionDate } from "@/lib/transactions";

export interface MonthlyBudgetData extends MonthlyBudgetServerData {
  currency: SupportedCurrency;
}

/**
 * The limit history and every month's spending, from IndexedDB once the device copy is ready (so
 * it works offline and shows pending changes immediately), otherwise the server data. Spending
 * follows the Home card's rules: expenses only, accounts included in the summary, one currency.
 */
export function useMonthlyBudgetData(
  ownerId: string,
  currency: SupportedCurrency,
  server: MonthlyBudgetServerData
): MonthlyBudgetData {
  const serverVersion = [
    server.available,
    server.historyAvailable,
    server.currentLimit,
    ...server.limits.map((limit) => `${limit.effective_month}:${limit.amount}`),
    ...server.spending.map((row) => `${row.month}:${row.categoryId}:${row.total}:${row.otherCurrencyCount}`),
  ].join("|");
  useOfflineRefresh(ownerId, serverVersion, "the monthly budget");

  const local = useLiveQuery(async () => {
    const meta = await offlineDb.syncMeta.get(ownerId);
    // An older device copy (before this feature) has no history flag yet: keep showing the
    // server data until the next refresh fills it in.
    if (!meta?.totalsMatch || meta.monthlyLimitsAvailable === undefined) return null;
    const [budget, limits, transactions, accounts, categories, profile] = await Promise.all([
      offlineDb.monthlyBudgets.get(ownerId),
      offlineDb.monthlyLimits.where("ownerId").equals(ownerId).toArray(),
      offlineDb.transactions.where("ownerId").equals(ownerId).toArray(),
      offlineDb.accounts.where("ownerId").equals(ownerId).toArray(),
      offlineDb.categories.where("ownerId").equals(ownerId).toArray(),
      offlineDb.profiles.get(ownerId),
    ]);
    const stored = profile?.default_currency;
    const localCurrency: SupportedCurrency =
      stored === "INR" || stored === "USD" || stored === "AED" ? stored : currency;
    const accountById = new Map(accounts.map((account) => [account.id, account]));

    const entries: SpendingEntry[] = [];
    for (const transaction of transactions) {
      if (transaction.type !== "expense") continue;
      const account = accountById.get(transaction.account_id);
      if (!normalizeIncludeInSummary(account?.include_in_summary)) continue;
      const date = normalizeTransactionDate(transaction.transaction_date);
      if (!date) continue;
      entries.push({
        month: date.slice(0, 7),
        categoryId: transaction.category_id,
        total: Number(transaction.amount) || 0,
        count: 1,
        sameCurrency: (account?.currency || localCurrency) === localCurrency,
      });
    }

    return {
      available: meta.budgetAvailable,
      historyAvailable: meta.monthlyLimitsAvailable,
      currentLimit: budget ? Number(budget.amount) || null : null,
      limits,
      spending: groupMonthlySpending(entries, new Map(categories.map((category) => [category.id, category]))),
      currency: localCurrency,
    } satisfies MonthlyBudgetData;
  }, [currency, ownerId]);

  return local ?? { ...server, currency };
}
