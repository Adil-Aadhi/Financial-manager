import type { createClient } from "@/lib/supabase/server";
import { normalizeIncludeInSummary } from "@/lib/accountSummary";
import {
  groupMonthlySpending,
  monthStartKey,
  type MonthlyLimitRecord,
  type MonthlySpendingRow,
  type SpendingEntry,
} from "@/lib/monthlyBudget";
import { monthLastDay } from "@/lib/dailyBudget";
import { getReportSource } from "@/lib/supabase/reports";

type ServerClient = Awaited<ReturnType<typeof createClient>>;

export interface MonthlyBudgetServerData {
  /** false when the monthly-budget migration has not been applied yet. */
  available: boolean;
  /** false when the monthly-budget-history migration has not been applied yet. */
  historyAvailable: boolean;
  /** The current limit, the same value the Home card shows. */
  currentLimit: number | null;
  limits: MonthlyLimitRecord[];
  spending: MonthlySpendingRow[];
}

const MISSING_OBJECT_CODES = new Set(["42P01", "PGRST205"]);

/**
 * The Monthly budget page's first render. The page shows IndexedDB data as soon as the device
 * copy is ready; this is only the server fallback. Spending is grouped in Postgres, so no
 * transaction rows are sent.
 */
export async function getMonthlyBudgetServerData(
  supabase: ServerClient,
  userId: string,
  currency: string,
  currentMonth: string
): Promise<MonthlyBudgetServerData> {
  const [budget, limits, source] = await Promise.all([
    supabase.from("monthly_budgets").select("amount").eq("user_id", userId).maybeSingle(),
    supabase
      .from("monthly_budget_limits")
      .select("effective_month, amount")
      .eq("user_id", userId)
      .order("effective_month"),
    getReportSource(supabase, userId, { start: "2000-01-01", end: monthLastDay(currentMonth) }),
  ]);
  if (budget.error && !MISSING_OBJECT_CODES.has(budget.error.code)) {
    console.error("Error fetching monthly budget:", budget.error.message);
  }
  if (limits.error && !MISSING_OBJECT_CODES.has(limits.error.code)) {
    console.error("Error fetching monthly budget history:", limits.error.message);
  }

  const accountById = new Map(source.accounts.map((account) => [account.id, account]));
  const entries: SpendingEntry[] = [];
  for (const row of source.rows) {
    const account = accountById.get(row.account_id);
    if (row.type !== "expense" || !normalizeIncludeInSummary(account?.include_in_summary)) continue;
    entries.push({
      month: String(row.month).slice(0, 7),
      categoryId: row.category_id,
      total: Number(row.total) || 0,
      count: Number(row.tx_count) || 0,
      sameCurrency: (account?.currency || currency) === currency,
    });
  }

  return {
    available: !MISSING_OBJECT_CODES.has(budget.error?.code ?? ""),
    historyAvailable: !limits.error,
    currentLimit: budget.data ? Number(budget.data.amount) || null : null,
    limits: ((limits.data ?? []) as MonthlyLimitRecord[]).filter(
      (record) => record.effective_month <= monthStartKey(currentMonth)
    ),
    spending: groupMonthlySpending(entries, new Map(source.categories.map((category) => [category.id, category]))),
  };
}
