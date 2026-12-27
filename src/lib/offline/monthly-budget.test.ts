import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { limitForMonth, type MonthlyLimitRecord } from "@/lib/monthlyBudget";
import { offlineDb, type OutboxEntry } from "@/lib/offline/db";
import { deleteBudgetLocally, saveBudgetLocally, setMonthLimitLocally } from "@/lib/offline/mutations";
import { removeLocalOwnerData } from "@/lib/offline/privacy";
import { overlayOutbox, type LocalSnapshotRows } from "@/lib/offline/snapshotOverlay";
import { runSyncBatch } from "@/lib/server/syncApply";
import type { SyncOperation } from "@/lib/sync/types";

/** Monthly limit history: offline writes, replay over a snapshot, and the sync server. */

type Row = Record<string, unknown>;
const ownerId = "11111111-1111-4111-8111-111111111111";
const NOW = new Date("2026-12-10T06:00:00.000Z");
const OLD = "2026-10-05T00:00:00.000Z";

/** Just enough of Supabase for monthly_budgets and monthly_budget_limits. */
class FakeStore {
  tables: Record<string, Row[]> = { monthly_budgets: [], monthly_budget_limits: [] };
  missing = new Set<string>();
  from(table: string) {
    const rows = this.tables[table];
    const missing = this.missing.has(table);
    const failure = { data: null, error: { code: "PGRST205", message: `no table ${table}` } };
    const filters: Array<[string, unknown]> = [];
    let run: () => Row[] = () => rows.filter((row) => filters.every(([key, value]) => row[key] === value));
    const query = {
      select: () => query,
      eq: (key: string, value: unknown) => (filters.push([key, value]), query),
      delete: () => {
        const find = run;
        run = () => find().map((row) => rows.splice(rows.indexOf(row), 1)[0]);
        return query;
      },
      upsert: (values: Row, options: { onConflict: string; ignoreDuplicates?: boolean }) => {
        run = () => {
          const existing = rows.find((row) => options.onConflict.split(",").every((key) => row[key] === values[key]));
          if (!existing) rows.push({ updated_at: new Date().toISOString(), ...values });
          else if (!options.ignoreDuplicates) Object.assign(existing, values);
          return existing ? [existing] : [rows[rows.length - 1]];
        };
        return query;
      },
      maybeSingle: async () => (missing ? failure : { data: run()[0] ?? null, error: null }),
      single: async () => (missing ? failure : { data: run()[0] ?? null, error: null }),
      then: (resolve: (value: unknown) => unknown) =>
        Promise.resolve(missing ? failure : { data: run(), error: null }).then(resolve),
    };
    return query;
  }
  limits() {
    return Object.fromEntries(this.tables.monthly_budget_limits.map((row) => [row.effective_month, row.amount]));
  }
}

const wire = (entry: OutboxEntry): SyncOperation => ({
  opId: entry.opId, seq: entry.seq!, ownerId: entry.ownerId, entity: entry.entity, entityId: entry.entityId,
  op: entry.op, payload: entry.payload, baseUpdatedAt: entry.baseUpdatedAt, editedAt: entry.updatedAt,
});
const outbox = () => offlineDb.outbox.where("ownerId").equals(ownerId).sortBy("seq");
const localLimits = async () =>
  Object.fromEntries((await offlineDb.monthlyLimits.toArray()).map((row) => [row.effective_month, row.amount]));
const sync = async (store: FakeStore, now = new Date()) =>
  runSyncBatch(store as never, ownerId, (await outbox()).map(wire), now);

async function seedDevice({ history = true } = {}) {
  const totals = { accounts: 0, transactions: 0, income: 0, expense: 0 };
  await offlineDb.syncMeta.put({
    ownerId, completedAt: OLD, budgetAvailable: true, monthlyLimitsAvailable: history,
    server: totals as never, local: totals as never, totalsMatch: true,
  });
  await offlineDb.monthlyBudgets.put({ ownerId, id: "budget", user_id: ownerId, amount: 20000, updated_at: OLD });
  if (history) {
    await offlineDb.monthlyLimits.put({
      ownerId, effective_month: "2026-10-01", user_id: ownerId, amount: 20000, updated_at: OLD,
    });
  }
}

function seedServer() {
  const store = new FakeStore();
  store.tables.monthly_budgets.push({ user_id: ownerId, amount: 20000, updated_at: OLD });
  store.tables.monthly_budget_limits.push({
    user_id: ownerId, effective_month: "2026-10-01", amount: 20000, updated_at: OLD,
  });
  return store;
}

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  await offlineDb.delete();
  await offlineDb.open();
});
afterEach(() => vi.useRealTimers());

describe("changing the current limit (the pencil)", () => {
  it("queues the same single change as before and remembers the month", async () => {
    await seedDevice();
    await saveBudgetLocally(ownerId, 25000);
    const queued = await outbox();
    expect(queued).toHaveLength(1);
    expect(queued[0]).toMatchObject({ entity: "budget", op: "UPDATE", payload: { user_id: ownerId, amount: 25000 } });
    expect(await localLimits()).toEqual({ "2026-10-01": 20000, "2026-12-01": 25000 });
    const limits = (await offlineDb.monthlyLimits.toArray()) as MonthlyLimitRecord[];
    expect(limitForMonth(limits, "2026-11")).toBe(20000);
  });

  it("removing the budget keeps past limits", async () => {
    await seedDevice();
    await deleteBudgetLocally(ownerId);
    expect(await localLimits()).toEqual({ "2026-10-01": 20000, "2026-12-01": null });
  });

  it("works exactly as before when the history migration is not applied", async () => {
    await seedDevice({ history: false });
    await saveBudgetLocally(ownerId, 25000);
    expect(await offlineDb.monthlyLimits.count()).toBe(0);
    expect(await outbox()).toHaveLength(1);
    const store = seedServer();
    store.missing.add("monthly_budget_limits");
    expect((await sync(store)).results[0].status).toBe("applied");
    // Also when the change was made in an earlier month.
    vi.setSystemTime(new Date("2027-01-03T06:00:00.000Z"));
    store.tables.monthly_budgets[0].amount = 1;
    expect((await sync(store)).results[0].status).toBe("applied");
  });

  it("an offline change that syncs next month is still recorded for the month it was made in", async () => {
    await seedDevice();
    await saveBudgetLocally(ownerId, 25000);
    vi.setSystemTime(new Date("2027-01-03T06:00:00.000Z"));
    const store = seedServer();
    expect((await sync(store)).results[0].status).toBe("applied");
    expect(store.limits()["2026-12-01"]).toBe(25000);
  });
});

describe("changing a past month", () => {
  it("changes that month only, on the device and on the server", async () => {
    await seedDevice();
    await setMonthLimitLocally(ownerId, "2026-09", 15000);
    await setMonthLimitLocally(ownerId, "2026-10", 18000);
    const expected = { "2026-09-01": 15000, "2026-10-01": 18000, "2026-11-01": 20000 };
    expect(await localLimits()).toEqual(expected);
    expect((await offlineDb.monthlyBudgets.get(ownerId))?.amount).toBe(20000);

    const store = seedServer();
    const response = await sync(store);
    expect(response.results.map((result) => result.status)).toEqual(["applied", "applied"]);
    expect(store.limits()).toEqual(expected);
    // Sending the same changes again (lost response) changes nothing.
    const again = await sync(store);
    expect(again.results.map((result) => result.status)).toEqual(["already-applied", "already-applied"]);
    expect(store.limits()).toEqual(expected);
  });

  it("removing last month's limit keeps this month's", async () => {
    await seedDevice();
    await setMonthLimitLocally(ownerId, "2026-11", null);
    expect(await localLimits()).toEqual({ "2026-10-01": 20000, "2026-11-01": null, "2026-12-01": 20000 });
  });

  it("editing the same month twice sends one change", async () => {
    await seedDevice();
    await setMonthLimitLocally(ownerId, "2026-10", 18000);
    await setMonthLimitLocally(ownerId, "2026-10", 19000);
    const queued = await outbox();
    expect(queued).toHaveLength(1);
    expect(queued[0].payload).toEqual({ amount: 19000, next_amount: 20000 });
  });

  it("never replaces a limit the following month already has on the server", async () => {
    await seedDevice();
    await setMonthLimitLocally(ownerId, "2026-10", 18000);
    const store = seedServer();
    store.tables.monthly_budget_limits.push({ user_id: ownerId, effective_month: "2026-11-01", amount: 30000, updated_at: OLD });
    await sync(store);
    expect(store.limits()).toEqual({ "2026-10-01": 18000, "2026-11-01": 30000 });
  });

  it("rejects the current month, bad amounts and malformed changes", async () => {
    await seedDevice();
    await expect(setMonthLimitLocally(ownerId, "2026-12", 5)).rejects.toThrow(/past months/);
    await expect(setMonthLimitLocally(ownerId, "2026-11", 0)).rejects.toThrow(/greater than zero/);
    const base = { opId: "x", seq: 1, ownerId, entity: "monthly_limit", op: "UPDATE", baseUpdatedAt: null, editedAt: NOW.toISOString() } as const;
    const store = seedServer();
    const send = (entityId: string, payload: Row) => runSyncBatch(store as never, ownerId, [{ ...base, entityId, payload }], NOW);
    expect((await send("2026-11-02", { amount: 5 })).status).toBe("invalid");
    expect((await send("2026-12-01", { amount: 5 })).results[0].status).toBe("rejected");
    expect((await send("2026-11-01", {})).results[0].status).toBe("rejected");
    expect(store.limits()).toEqual({ "2026-10-01": 20000 });
  });
});

describe("refreshing while changes are waiting", () => {
  it("keeps the waiting changes over the downloaded copy", async () => {
    await seedDevice();
    await setMonthLimitLocally(ownerId, "2026-10", 18000);
    await saveBudgetLocally(ownerId, 25000);
    const server: LocalSnapshotRows = {
      accounts: [], categories: [], transactions: [],
      budget: { ownerId, id: "budget", user_id: ownerId, amount: 20000, updated_at: OLD },
      monthlyLimits: [{ ownerId, effective_month: "2026-10-01", user_id: ownerId, amount: 20000, updated_at: OLD }],
    };
    const rows = overlayOutbox(ownerId, server, server, await outbox());
    expect(Object.fromEntries(rows.monthlyLimits!.map((row) => [row.effective_month, row.amount]))).toEqual(await localLimits());
    expect(rows.budget?.amount).toBe(25000);
    expect(rows.monthlyLimits!.every((row) => !("next_amount" in row))).toBe(true);
  });

  it("removing this device's data removes the history", async () => {
    await seedDevice();
    await removeLocalOwnerData(ownerId);
    expect(await offlineDb.monthlyLimits.count()).toBe(0);
  });
});
