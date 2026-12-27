import "client-only";

import { offlineDb, type OutboxEntry } from "@/lib/offline/db";
import { normalizeTransactionDate } from "@/lib/transactions";

function amountText(value: unknown) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? amount.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })
    : "";
}

function dateText(value: unknown) {
  const date = typeof value === "string" ? normalizeTransactionDate(value) : "";
  if (!date) return "";
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month - 1, day))
  );
}

/** A short, human description of a queued change, e.g. "Added expense 250 · 5 Nov". */
export async function describeChange(entry: OutboxEntry): Promise<string> {
  const payload = entry.payload;
  switch (entry.entity) {
    case "transaction": {
      const stored = await offlineDb.transactions.get([entry.ownerId, entry.entityId]);
      const source = { ...(stored ?? {}), ...payload } as Record<string, unknown>;
      const kind = source.type === "income" ? "income" : "expense";
      const details = [amountText(source.amount), dateText(source.transaction_date)].filter(Boolean).join(" · ");
      if (entry.op === "DELETE") return "Deleted a transaction";
      return `${entry.op === "CREATE" ? "Added" : "Edited"} ${kind}${details ? ` ${details}` : ""}`;
    }
    case "account": {
      const stored = await offlineDb.accounts.get([entry.ownerId, entry.entityId]);
      const name = String(payload.name ?? stored?.name ?? "an account");
      if (entry.op === "CREATE") return `Added account “${name}”`;
      if ("archived_at" in payload) return payload.archived_at === null ? `Unarchived account “${name}”` : `Archived account “${name}”`;
      if ("deleted_at" in payload) return payload.deleted_at === null ? `Restored account “${name}”` : `Moved account “${name}” to Trash`;
      return `Edited account “${name}”`;
    }
    case "category": {
      const stored = await offlineDb.categories.get([entry.ownerId, entry.entityId]);
      const name = String(payload.name ?? stored?.name ?? "");
      if (entry.op === "DELETE") return name ? `Deleted category “${name}”` : "Deleted a category";
      return `${entry.op === "CREATE" ? "Added" : "Edited"} category “${name}”`;
    }
    case "budget":
      return entry.op === "DELETE" ? "Removed the monthly budget" : `Set the monthly budget to ${amountText(payload.amount)}`;
    case "monthly_limit": {
      const [year, month] = entry.entityId.split("-").map(Number);
      const label = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(
        new Date(Date.UTC(year, month - 1, 1))
      );
      return payload.amount === null
        ? `Removed the monthly limit for ${label}`
        : `Set the monthly limit for ${label} to ${amountText(payload.amount)}`;
    }
    case "daily_expense": {
      if (entry.op === "DELETE") return "Deleted a daily budget expense";
      const stored = await offlineDb.dailyBudgetExpenses.get([entry.ownerId, entry.entityId]);
      const source = { ...(stored ?? {}), ...payload } as Record<string, unknown>;
      const details = [amountText(source.amount), dateText(source.expense_date)].filter(Boolean).join(" · ");
      return `${entry.op === "CREATE" ? "Added" : "Edited"} daily budget expense${details ? ` ${details}` : ""}`;
    }
    case "daily_limit":
      return entry.op === "DELETE"
        ? `Removed the daily limit change from ${dateText(entry.entityId)}`
        : `Set the daily limit to ${amountText(payload.amount)} from ${dateText(entry.entityId)}`;
    case "subscription": {
      const stored = await offlineDb.subscriptions.get([entry.ownerId, entry.entityId]);
      const name = String(payload.name ?? stored?.name ?? "a subscription");
      if (entry.op === "DELETE") return `Deleted subscription “${name}”`;
      return `${entry.op === "CREATE" ? "Added" : "Edited"} subscription “${name}”`;
    }
    case "subscription_payment":
      return entry.op === "DELETE"
        ? `Undid subscription payment from ${dateText(payload.due_date)}`
        : `Marked subscription paid for ${dateText(payload.due_date)}`;
    case "bill": {
      const stored = await offlineDb.bills.get([entry.ownerId, entry.entityId]);
      const name = String(payload.name ?? stored?.name ?? "a bill");
      if (entry.op === "DELETE") return `Deleted bill “${name}”`;
      return `${entry.op === "CREATE" ? "Added" : "Edited"} bill “${name}”`;
    }
    case "bill_payment":
      return entry.op === "DELETE"
        ? `Removed bill payment from ${dateText(payload.due_date)}`
        : `${entry.op === "UPDATE" ? "Edited" : "Recorded"} bill payment${payload.due_date ? ` for ${dateText(payload.due_date)}` : ""}`;
    case "installment_plan": {
      const stored = await offlineDb.installmentPlans.get([entry.ownerId, entry.entityId]);
      const name = String(payload.name ?? stored?.name ?? "an installment plan");
      if (entry.op === "DELETE") return `Deleted installment plan “${name}”`;
      return `${entry.op === "CREATE" ? "Added" : "Edited"} installment plan “${name}”`;
    }
    case "installment_payment": {
      const number = payload.installment_number ? ` ${String(payload.installment_number)}` : "";
      if (entry.op === "DELETE") return `Undid installment${number} payment`;
      const amount = amountText(payload.actual_amount);
      return `${entry.op === "UPDATE" ? "Edited" : "Recorded"} installment${number} payment${amount ? ` · ${amount}` : ""}`;
    }
    case "ledger_person": {
      const stored = await offlineDb.ledgerPeople.get([entry.ownerId, entry.entityId]);
      const name = String(payload.name ?? stored?.name ?? "a person");
      if (entry.op === "DELETE") return `Deleted ${name} from the ledger`;
      if (payload.archived_at) return `Archived ${name} in the ledger`;
      return `${entry.op === "CREATE" ? "Added" : "Edited"} ${name} in the ledger`;
    }
    case "ledger_group": {
      const stored = await offlineDb.ledgerGroups.get([entry.ownerId, entry.entityId]);
      const name = String(payload.name ?? stored?.name ?? "a group");
      if (entry.op === "DELETE") return `Deleted recurring group “${name}”`;
      return `${entry.op === "CREATE" ? "Added" : "Edited"} recurring group “${name}”`;
    }
    case "ledger_member":
      return entry.op === "DELETE" ? "Removed a group member" : "Added a group member";
    case "ledger_rate":
      return `Set a member's contribution to ${amountText(payload.amount)}`;
    case "ledger_span":
      return payload.to_date ? `Member ${payload.end_reason === "left" ? "left" : "paused"} a group` : "Member joined a group again";
    case "ledger_expense": {
      const stored = await offlineDb.ledgerExpenses.get([entry.ownerId, entry.entityId]);
      const title = String(payload.title ?? stored?.title ?? "an expense");
      if (entry.op === "DELETE") return `Deleted shared expense “${title}”`;
      return `${entry.op === "CREATE" ? "Added" : "Edited"} shared expense “${title}”`;
    }
    case "ledger_obligation": {
      const stored = await offlineDb.ledgerObligations.get([entry.ownerId, entry.entityId]);
      const title = String(payload.title ?? stored?.title ?? "a due");
      if (entry.op === "DELETE") return `Deleted due “${title}”`;
      if (payload.source === "recurring") return `Generated recurring due “${title}”`;
      return `${entry.op === "CREATE" ? "Added" : "Edited"} due “${title}”`;
    }
    case "ledger_payment": {
      const amount = amountText(payload.amount);
      if (payload.voided_at) return `Voided a ledger payment${amount ? ` · ${amount}` : ""}`;
      return `${entry.op === "UPDATE" ? "Edited" : "Recorded"} ledger payment${amount ? ` · ${amount}` : ""}`;
    }
  }
}
