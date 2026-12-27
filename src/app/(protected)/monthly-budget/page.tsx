import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { MonthlyBudgetHistory } from "@/components/budget/MonthlyBudgetHistory";
import { PageHeader } from "@/components/layout/AppShell";
import { dailyBudgetToday, monthOfDate } from "@/lib/dailyBudget";
import { getMonthlyBudgetServerData } from "@/lib/supabase/monthlyBudget";
import { getAuthenticatedUserProfile } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export const metadata: Metadata = {
  title: "Monthly budget | AccountTracker",
  description: "Your monthly limit, what you used and what was left, month by month.",
};

export default async function MonthlyBudgetPage() {
  const { user, profile } = await getAuthenticatedUserProfile();
  if (!user || !profile) redirect("/login");

  const today = dailyBudgetToday();
  const supabase = await createClient();
  // Every month (history is browsable); the device copy replaces this once it is ready.
  const server = await getMonthlyBudgetServerData(supabase, user.id, profile.default_currency, monthOfDate(today));

  return (
    <>
      <Link
        href="/home"
        className="mb-2 inline-flex items-center gap-1 rounded-lg px-1.5 py-1 text-xs font-semibold text-fg-muted transition-colors hover:bg-glass-hover hover:text-fg"
      >
        <ChevronLeft className="h-3.5 w-3.5" /> Home
      </Link>
      <PageHeader
        eyebrow="Budget"
        title="Monthly budget"
        description="Your limit, what you used and what was left, month by month."
      />
      <MonthlyBudgetHistory
        ownerId={user.id}
        currency={profile.default_currency}
        server={server}
        serverToday={today}
      />
    </>
  );
}
