"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { validateBudgetAmount } from "@/lib/budget";
import { isMonthKey } from "@/lib/dailyBudget";
import { monthStartKey } from "@/lib/monthlyBudget";
import { runSyncBatch } from "@/lib/server/syncApply";

export interface BudgetActionResult {
  success: boolean;
  error?: string;
  amount?: number;
}

/** Create or update the signed-in user's single monthly budget. */
export async function saveMonthlyBudgetAction(amount: number): Promise<BudgetActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "You must be signed in to set a budget." };

  const value = typeof amount === "number" ? Math.round(amount * 100) / 100 : Number.NaN;
  const validationError = validateBudgetAmount(value);
  if (validationError) return { success: false, error: validationError };

  // Ownership comes from the session, never from the client. The unique
  // user_id constraint makes repeated submissions update the same row.
  const { data, error } = await supabase
    .from("monthly_budgets")
    .upsert({ user_id: user.id, amount: value }, { onConflict: "user_id" })
    .select("amount")
    .single();

  if (error || !data) {
    console.error("Database error saving monthly budget:", error?.message);
    const missingTable = error?.code === "42P01" || error?.code === "PGRST205";
    return {
      success: false,
      error: missingTable
        ? "Run the monthly-budget migration before setting a budget."
        : "Unable to save your budget.",
    };
  }

  revalidatePath("/home");
  revalidatePath("/monthly-budget");
  return { success: true, amount: Number(data.amount) };
}

/**
 * Sets (or with null, removes) one past month's limit. Runs through runSyncBatch, so online and
 * offline changes share the same validation and ownership checks. `nextAmount` is the limit the
 * following month keeps when it has no record of its own (see followingMonthLimit).
 */
export async function setMonthLimitAction(input: {
  month: string;
  amount: number | null;
  nextAmount?: number | null;
}): Promise<BudgetActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "You must be signed in to change a limit." };
  if (!isMonthKey(input.month)) return { success: false, error: "Choose a valid month." };

  const response = await runSyncBatch(supabase, user.id, [
    {
      opId: crypto.randomUUID(),
      seq: 1,
      ownerId: user.id,
      entity: "monthly_limit",
      entityId: monthStartKey(input.month),
      op: "UPDATE",
      payload: {
        amount: input.amount,
        ...(input.nextAmount === undefined ? {} : { next_amount: input.nextAmount }),
      },
      // Direct online edit: there is no older device version to compare against.
      baseUpdatedAt: null,
      editedAt: new Date().toISOString(),
    },
  ]);
  const result = response.results[0];
  if (result?.status === "applied" || result?.status === "already-applied") {
    revalidatePath("/monthly-budget");
    return { success: true };
  }
  return { success: false, error: result?.error ?? response.error ?? "Unable to save this limit." };
}

/** Remove the signed-in user's monthly budget. Transactions are untouched. */
export async function deleteMonthlyBudgetAction(): Promise<BudgetActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "You must be signed in to remove a budget." };

  const { error } = await supabase.from("monthly_budgets").delete().eq("user_id", user.id);

  if (error) {
    console.error("Database error removing monthly budget:", error.message);
    return { success: false, error: "Unable to remove your budget." };
  }

  revalidatePath("/home");
  revalidatePath("/monthly-budget");
  return { success: true };
}
