/**
 * Monthly budget history: which limit applied to a month, what was spent and what was left.
 * Pure functions (no I/O), shared by the page, the offline writes and the sync server.
 *
 * The current month always uses the current limit (monthly_budgets, the same value the Home card
 * shows). Past months use the history: the latest record at or before that month.
 */

import { validateBudgetAmount } from "@/lib/budget";
import { addMonths, isDateKey, isMonthKey, toCents } from "@/lib/dailyBudget";
import { getTransactionMonthRange } from "@/lib/month";

export interface MonthlyLimitRecord {
  /** First day of the month the limit starts, "YYYY-MM-01". */
  effective_month: string;
  /** null: the budget was removed, so there is no limit from this month on. */
  amount: number | string | null;
}

/** One category's expenses in one month. */
export interface MonthlySpendingRow {
  /** "YYYY-MM" */
  month: string;
  categoryId: string;
  name: string;
  icon: string;
  /** In the budget currency. */
  total: number;
  /** Expenses in accounts using another currency: counted, never added to the total. */
  otherCurrencyCount: number;
}

export interface MonthlyBudgetMonth {
  month: string;
  /** null when no limit is saved for the month. */
  limit: number | null;
  spent: number;
  /** Limit minus spent, never negative. 0 without a limit. */
  free: number;
  /** Spent above the limit. 0 within the limit or without one. */
  over: number;
  otherCurrencyCount: number;
  categories: Array<{ id: string; name: string; icon: string; total: number }>;
}

/** A mistyped date far in the past must not produce hundreds of empty months. */
const MAX_MONTHS = 240;

/** The current "YYYY-MM" on India's calendar, like every other financial month in the app. */
export function budgetMonthOf(date = new Date()) {
  return getTransactionMonthRange(date).prefix;
}

export function monthStartKey(month: string) {
  return `${month}-01`;
}

export function isMonthStartKey(value: unknown): value is string {
  return isDateKey(value) && value.endsWith("-01");
}

export function limitForMonth(limits: MonthlyLimitRecord[], month: string): number | null {
  const key = monthStartKey(month);
  let latest: MonthlyLimitRecord | null = null;
  for (const record of limits) {
    if (record.effective_month > key) continue;
    if (!latest || record.effective_month > latest.effective_month) latest = record;
  }
  return latest === null || latest.amount === null ? null : Number(latest.amount) || null;
}

/**
 * Changing a past month must change that month only. When the following month has no record of its
 * own it would silently take the new value, so it is given the limit it had until now.
 * undefined: the following month already has its own record.
 */
export function followingMonthLimit(
  limits: MonthlyLimitRecord[],
  month: string,
  currentMonth: string,
  currentLimit: number | null
): number | null | undefined {
  const next = addMonths(month, 1);
  if (limits.some((record) => record.effective_month === monthStartKey(next))) return undefined;
  return next === currentMonth ? currentLimit : limitForMonth(limits, next);
}

/** Validates a past month's limit; returns an error message or null. */
export function validateMonthLimit(month: string, amount: number | null, currentMonth: string) {
  if (!isMonthKey(month)) return "Choose a valid month.";
  if (month >= currentMonth) return "Only past months can be changed here.";
  return amount === null ? null : validateBudgetAmount(amount);
}

/** Every month from the first one with spending or a limit up to the current month, newest first. */
export function calculateMonthlyBudget(
  limits: MonthlyLimitRecord[],
  spending: MonthlySpendingRow[],
  currentLimit: number | null,
  currentMonth: string
): MonthlyBudgetMonth[] {
  const byMonth = new Map<string, MonthlySpendingRow[]>();
  let earliest = currentMonth;
  for (const row of spending) {
    if (row.month > currentMonth) continue;
    if (row.month < earliest) earliest = row.month;
    const rows = byMonth.get(row.month);
    if (rows) rows.push(row);
    else byMonth.set(row.month, [row]);
  }
  for (const record of limits) {
    const month = record.effective_month.slice(0, 7);
    if (record.amount !== null && month < earliest) earliest = month;
  }

  const months: MonthlyBudgetMonth[] = [];
  for (let month = currentMonth; month >= earliest && months.length < MAX_MONTHS; month = addMonths(month, -1)) {
    const rows = byMonth.get(month) ?? [];
    const limit = month === currentMonth ? currentLimit : limitForMonth(limits, month);
    const spentCents = rows.reduce((sum, row) => sum + toCents(row.total), 0);
    const leftCents = limit === null ? 0 : toCents(limit) - spentCents;
    months.push({
      month,
      limit,
      spent: spentCents / 100,
      free: Math.max(0, leftCents) / 100,
      over: Math.max(0, -leftCents) / 100,
      otherCurrencyCount: rows.reduce((sum, row) => sum + row.otherCurrencyCount, 0),
      categories: rows
        .filter((row) => row.total > 0)
        .map((row) => ({ id: row.categoryId, name: row.name, icon: row.icon, total: row.total }))
        .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name)),
    });
  }
  return months;
}

export interface SpendingEntry {
  month: string;
  categoryId: string | null;
  total: number;
  count: number;
  /** false: the account uses a currency other than the budget's. */
  sameCurrency: boolean;
}

/** Groups expenses by month and category, keeping other currencies out of the totals. */
export function groupMonthlySpending(
  entries: Iterable<SpendingEntry>,
  categoryById: Map<string, { name: string; icon: string }>
): MonthlySpendingRow[] {
  const groups = new Map<string, MonthlySpendingRow>();
  for (const entry of entries) {
    const categoryId = entry.categoryId ?? "";
    const key = `${entry.month}|${categoryId}`;
    let group = groups.get(key);
    if (!group) {
      const category = categoryById.get(categoryId);
      group = {
        month: entry.month,
        categoryId,
        name: category?.name ?? "Uncategorised",
        icon: category?.icon ?? "",
        total: 0,
        otherCurrencyCount: 0,
      };
      groups.set(key, group);
    }
    if (entry.sameCurrency) group.total = (toCents(group.total) + toCents(entry.total)) / 100;
    else group.otherCurrencyCount += entry.count;
  }
  return [...groups.values()];
}
