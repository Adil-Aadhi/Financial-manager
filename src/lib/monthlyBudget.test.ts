import { describe, expect, it } from "vitest";
import {
  budgetMonthOf,
  calculateMonthlyBudget,
  followingMonthLimit,
  groupMonthlySpending,
  isMonthStartKey,
  limitForMonth,
  validateMonthLimit,
  type MonthlySpendingRow,
} from "./monthlyBudget";

const spend = (month: string, total: number, extra: Partial<MonthlySpendingRow> = {}): MonthlySpendingRow => ({
  month, categoryId: "food", name: "Food", icon: "utensils", total, otherCurrencyCount: 0, ...extra,
});
const limits = [
  { effective_month: "2026-10-01", amount: "20000.00" },
  { effective_month: "2026-12-01", amount: 25000 },
];

describe("limitForMonth", () => {
  it("uses the latest limit at or before the month", () => {
    expect(limitForMonth(limits, "2026-09")).toBeNull();
    expect(limitForMonth(limits, "2026-10")).toBe(20000);
    expect(limitForMonth(limits, "2026-11")).toBe(20000);
    expect(limitForMonth(limits, "2027-01")).toBe(25000);
  });

  it("has no limit from the month it was removed in", () => {
    const removed = [...limits, { effective_month: "2026-11-01", amount: null }];
    expect(limitForMonth(removed, "2026-10")).toBe(20000);
    expect(limitForMonth(removed, "2026-11")).toBeNull();
    expect(limitForMonth(removed, "2026-12")).toBe(25000);
  });
});

describe("calculateMonthlyBudget", () => {
  it("lists every month newest first with limit, used and free", () => {
    const months = calculateMonthlyBudget(
      limits,
      [spend("2026-08", 500), spend("2026-10", 18200.5), spend("2026-11", 21000), spend("2026-12", 100)],
      25000,
      "2026-12"
    );
    expect(months.map(({ month, limit, spent, free, over }) => [month, limit, spent, free, over])).toEqual([
      ["2026-12", 25000, 100, 24900, 0],
      ["2026-11", 20000, 21000, 0, 1000],
      ["2026-10", 20000, 18200.5, 1799.5, 0],
      ["2026-09", null, 0, 0, 0],
      ["2026-08", null, 500, 0, 0],
    ]);
  });

  it("uses the current limit for this month, exactly like the Home card", () => {
    expect(calculateMonthlyBudget(limits, [], 9000, "2026-12")[0].limit).toBe(9000);
    expect(calculateMonthlyBudget(limits, [], null, "2026-12")[0].limit).toBeNull();
  });

  it("always shows the current month and ignores future-dated spending", () => {
    const months = calculateMonthlyBudget([], [spend("2027-03", 10)], null, "2026-12");
    expect(months.map((month) => month.month)).toEqual(["2026-12"]);
  });

  it("does not build hundreds of months for a mistyped date", () => {
    expect(calculateMonthlyBudget([], [spend("0202-01", 10)], null, "2026-12").length).toBe(240);
  });

  it("adds money without rounding drift", () => {
    const rows = Array.from({ length: 10 }, (_, index) => spend("2026-12", 0.1, { categoryId: String(index) }));
    expect(calculateMonthlyBudget([], rows, 1, "2026-12")[0]).toMatchObject({ spent: 1, free: 0, over: 0 });
  });
});

describe("followingMonthLimit", () => {
  it("keeps the next month's old limit only when it has no record", () => {
    expect(followingMonthLimit(limits, "2026-10", "2026-12", 25000)).toBe(20000);
    expect(followingMonthLimit(limits, "2026-11", "2026-12", 25000)).toBeUndefined();
    expect(followingMonthLimit(limits, "2026-08", "2026-12", 25000)).toBeNull();
    expect(followingMonthLimit([], "2026-11", "2026-12", 25000)).toBe(25000);
  });
});

describe("groupMonthlySpending", () => {
  it("groups by month and category and never adds another currency", () => {
    const rows = groupMonthlySpending(
      [
        { month: "2026-11", categoryId: "food", total: 10.1, count: 1, sameCurrency: true },
        { month: "2026-11", categoryId: "food", total: 5.2, count: 1, sameCurrency: true },
        { month: "2026-11", categoryId: "food", total: 99, count: 2, sameCurrency: false },
        { month: "2026-12", categoryId: null, total: 3, count: 1, sameCurrency: true },
      ],
      new Map([["food", { name: "Food", icon: "utensils" }]])
    );
    expect(rows).toEqual([
      { month: "2026-11", categoryId: "food", name: "Food", icon: "utensils", total: 15.3, otherCurrencyCount: 2 },
      { month: "2026-12", categoryId: "", name: "Uncategorised", icon: "", total: 3, otherCurrencyCount: 0 },
    ]);
  });
});

describe("months and validation", () => {
  it("uses India's calendar", () => {
    expect(budgetMonthOf(new Date("2026-11-30T18:29:00Z"))).toBe("2026-11");
    expect(budgetMonthOf(new Date("2026-11-30T18:30:00Z"))).toBe("2026-12");
  });

  it("accepts only past months and valid amounts", () => {
    expect(isMonthStartKey("2026-11-01")).toBe(true);
    expect(isMonthStartKey("2026-11-02")).toBe(false);
    expect(validateMonthLimit("2026-11", 500, "2026-12")).toBeNull();
    expect(validateMonthLimit("2026-11", null, "2026-12")).toBeNull();
    expect(validateMonthLimit("2026-12", 500, "2026-12")).toMatch(/past months/);
    expect(validateMonthLimit("2026-11", 0, "2026-12")).toMatch(/greater than zero/);
    expect(validateMonthLimit("2026-13", 5, "2026-12")).toMatch(/valid month/);
  });
});
