"use client";

import React, { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pencil, PieChart, Plus, Target } from "lucide-react";
import { CategoryTile } from "@/components/categories/CategoryIcon";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressFill } from "@/components/ui/ProgressFill";
import { SectionRefreshIndicator } from "@/components/ui/SectionRefreshIndicator";
import { formatPercent, getBudgetStatus } from "@/lib/budget";
import { cn } from "@/lib/cn";
import { addMonths, formatMonthLabel, monthOfDate } from "@/lib/dailyBudget";
import { formatMoney } from "@/lib/format";
import { calculateMonthlyBudget, followingMonthLimit, type MonthlyBudgetMonth } from "@/lib/monthlyBudget";
import { useOnlineStatus } from "@/lib/offline/useOnlineStatus";
import type { MonthlyBudgetServerData } from "@/lib/supabase/monthlyBudget";
import type { SupportedCurrency } from "@/lib/supabase/profile";
import { useIndiaToday } from "@/lib/useIndiaToday";
import { LEVEL_STYLES } from "./MonthlyBudgetCard";
import { MonthlyBudgetModal } from "./MonthlyBudgetModal";
import { MonthLimitModal } from "./MonthLimitModal";
import { useMonthlyBudgetData } from "./useMonthlyBudget";

/** Months shown before "Show older months". */
const PAGE = 12;

export function MonthlyBudgetHistory({
  ownerId,
  currency: serverCurrency,
  server,
  serverToday,
}: {
  ownerId: string;
  currency: SupportedCurrency;
  server: MonthlyBudgetServerData;
  serverToday: string;
}) {
  const data = useMonthlyBudgetData(ownerId, serverCurrency, server);
  const { currency, limits, spending, currentLimit } = data;
  const currentMonth = monthOfDate(useIndiaToday(serverToday));
  const isOnline = useOnlineStatus();
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [visible, setVisible] = useState(PAGE);
  const [editingMonth, setEditingMonth] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const months = useMemo(
    () => calculateMonthlyBudget(limits, spending, currentLimit, currentMonth),
    [limits, spending, currentLimit, currentMonth]
  );

  if (!data.available) {
    return (
      <Card>
        <EmptyState
          icon={<Target className="h-5 w-5" />}
          title="Budgets need a database update"
          description="Run the monthly-budget migration to turn this feature on."
        />
      </Card>
    );
  }

  const month = months.find((entry) => entry.month === selectedMonth) ?? months[0];
  const isCurrent = month.month === currentMonth;
  const editing = months.find((entry) => entry.month === editingMonth);
  const canEdit = isCurrent || data.historyAvailable;

  const openMonth = (value: string) => {
    setSelectedMonth(value === currentMonth ? null : value);
    topRef.current?.scrollIntoView({
      block: "start",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  return (
    <div ref={topRef} className="relative scroll-mt-24 space-y-4 sm:space-y-5">
      <SectionRefreshIndicator scope="monthly-budget" className="absolute right-0 -top-5" />
      {!isOnline && (
        <Alert variant="info">You are offline. Changes are saved on this device and sync when you reconnect.</Alert>
      )}
      {!data.historyAvailable && (
        <Alert variant="warning">
          Past limits need a database update. Run the monthly-budget-history migration to save each month&apos;s limit.
        </Alert>
      )}

      <section aria-label="Month" className="glass-strong glass-edge overflow-hidden rounded-3xl p-4 sm:p-7">
        <div className="pointer-events-none absolute -left-16 -bottom-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,var(--aurora-2),transparent_70%)]" />
        <div className="relative flex items-center justify-between gap-2">
          <MonthArrow
            label="Previous month"
            disabled={month.month <= months[months.length - 1].month}
            onClick={() => setSelectedMonth(addMonths(month.month, -1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </MonthArrow>
          <div className="min-w-0 text-center">
            <h2 className="truncate text-[15px] font-semibold tracking-tight text-fg" aria-live="polite">
              {formatMonthLabel(month.month)}
            </h2>
            <p className="text-[11px] text-fg-subtle">{isCurrent ? "This month" : "Past month"}</p>
          </div>
          <MonthArrow
            label="Next month"
            disabled={isCurrent}
            onClick={() => setSelectedMonth(addMonths(month.month, 1))}
          >
            <ChevronRight className="h-4 w-4" />
          </MonthArrow>
        </div>

        <MonthDetails key={month.month} month={month} isCurrent={isCurrent} currency={currency} />

        <div className="relative mt-4 flex flex-wrap items-center justify-center gap-2">
          {canEdit && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={month.limit === null ? <Plus className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
              onClick={() => setEditingMonth(month.month)}
            >
              {month.limit === null ? "Add limit" : "Edit limit"}
            </Button>
          )}
          {!isCurrent && (
            <Button variant="ghost" size="sm" onClick={() => setSelectedMonth(null)}>
              Back to this month
            </Button>
          )}
        </div>
      </section>

      <Card title="Where it went" description={formatMonthLabel(month.month)}>
        {month.categories.length === 0 ? (
          <EmptyState icon={<PieChart className="h-5 w-5" />} title="Nothing spent this month" />
        ) : (
          <ul className="space-y-2.5">
            {month.categories.map((category) => (
              <li key={category.id} className="flex items-center gap-3">
                <CategoryTile icon={category.icon} size="sm" />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-fg">{category.name}</span>
                <span className="text-[11px] text-fg-subtle">
                  {month.spent > 0 ? Math.round((category.total / month.spent) * 100) : 0}%
                </span>
                <span className="shrink-0 text-right font-money text-[13px] font-semibold text-fg">
                  {formatMoney(category.total, currency)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="All months" description="Newest first · tap a month to open it" bodyClassName="pt-2">
        <ul className="divide-y divide-line">
          {months.slice(0, visible).map((entry) => (
            <MonthRow
              key={entry.month}
              entry={entry}
              currency={currency}
              isCurrent={entry.month === currentMonth}
              isSelected={entry.month === month.month}
              onOpen={() => openMonth(entry.month)}
            />
          ))}
        </ul>
        {months.length > visible && (
          <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={() => setVisible(visible + PAGE)}>
            Show older months
          </Button>
        )}
      </Card>

      {editing &&
        (editing.month === currentMonth ? (
          <MonthlyBudgetModal
            isOpen
            onClose={() => setEditingMonth(null)}
            currency={currency}
            currentAmount={currentLimit}
          />
        ) : (
          <MonthLimitModal
            month={editing.month}
            limit={editing.limit}
            nextAmount={followingMonthLimit(limits, editing.month, currentMonth, currentLimit)}
            currency={currency}
            onClose={() => setEditingMonth(null)}
          />
        ))}
    </div>
  );
}

function MonthArrow({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-fg-muted transition-colors hover:bg-glass-hover hover:text-fg disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function MonthDetails({
  month,
  isCurrent,
  currency,
}: {
  month: MonthlyBudgetMonth;
  isCurrent: boolean;
  currency: SupportedCurrency;
}) {
  const status = month.limit === null ? null : getBudgetStatus(month.spent, month.limit);
  const style = status ? LEVEL_STYLES[status.level] : null;
  const over = month.over > 0;
  const percent = status ? formatPercent(status.percentUsed) : "";
  // A finished month states the result instead of a warning about what is left.
  const message = !status
    ? ""
    : isCurrent
      ? status.message
      : over
        ? "You went over your limit."
        : month.free === 0
          ? "You used all of your limit."
          : "You stayed within your limit.";

  return (
    <div className="relative animate-fade">
      <p className="mt-4 text-[11px] font-medium text-fg-subtle">
        {!status ? "Spent" : over ? "Over limit by" : isCurrent ? "Free to spend" : "Left unspent"}
      </p>
      <p
        className={cn(
          "mt-1 font-money text-[30px] font-bold leading-none tracking-tight sm:text-4xl",
          over ? "text-danger" : "text-fg"
        )}
      >
        {formatMoney(!status ? month.spent : over ? month.over : month.free, currency)}
      </p>

      {status && style ? (
        <>
          <div
            role="progressbar"
            aria-label="Limit used"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(100, Math.round(status.percentUsed))}
            aria-valuetext={`${percent} of the limit used`}
            className="mt-4 h-2.5 overflow-hidden rounded-full bg-line"
          >
            <ProgressFill percent={status.percentUsed} className={style.bar} />
          </div>
          <div className="mt-2 flex items-start justify-between gap-3 text-xs">
            <p className={cn("flex min-w-0 items-start gap-1.5 font-medium", style.text)}>
              <span className="mt-px shrink-0">{style.icon}</span>
              <span className="text-fg-muted">{message}</span>
            </p>
            <span className={cn("shrink-0 font-money font-bold", style.text)}>{percent} used</span>
          </div>
        </>
      ) : (
        <p className="mt-3 text-xs text-fg-muted">
          {isCurrent ? "No limit is set." : "No limit is saved for this month."}
        </p>
      )}

      <dl className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
        <Tile label="Limit" value={month.limit === null ? "Not set" : formatMoney(month.limit, currency)} />
        <Tile label="Used" value={formatMoney(month.spent, currency)} />
        <Tile
          label={over ? "Over" : "Free"}
          value={month.limit === null ? "–" : formatMoney(over ? month.over : month.free, currency)}
          className={month.limit === null ? undefined : over ? "text-danger" : "text-positive"}
        />
      </dl>

      {month.otherCurrencyCount > 0 && (
        <p className="mt-3 text-[11px] text-fg-subtle">
          {month.otherCurrencyCount} expense{month.otherCurrencyCount === 1 ? "" : "s"} in another currency{" "}
          {month.otherCurrencyCount === 1 ? "isn't" : "aren't"} counted.
        </p>
      )}
    </div>
  );
}

function Tile({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className="min-w-0 rounded-2xl border border-line bg-glass-hover p-2.5 sm:p-3">
      <dt className="truncate text-[11px] font-medium text-fg-subtle">{label}</dt>
      <dd className={cn("mt-0.5 truncate font-money text-[13px] font-bold text-fg sm:text-base", className)}>{value}</dd>
    </div>
  );
}

function MonthRow({
  entry,
  currency,
  isCurrent,
  isSelected,
  onOpen,
}: {
  entry: MonthlyBudgetMonth;
  currency: SupportedCurrency;
  isCurrent: boolean;
  isSelected: boolean;
  onOpen: () => void;
}) {
  const over = entry.over > 0;
  const status = entry.limit === null ? null : getBudgetStatus(entry.spent, entry.limit);
  return (
    <li className="py-1">
      <button
        type="button"
        onClick={onOpen}
        aria-current={isSelected ? "true" : undefined}
        className={cn(
          "pressable w-full cursor-pointer rounded-xl px-2 py-2.5 text-left hover:bg-glass-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
          isSelected && "bg-glass-hover"
        )}
      >
        <span className="flex items-center gap-3">
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-fg">
              {formatMonthLabel(entry.month)}
              {isCurrent && (
                <span className="rounded-full bg-accent/12 px-1.5 py-px text-[10px] font-semibold text-accent">Now</span>
              )}
            </span>
            <span className="mt-0.5 block truncate text-[11px] text-fg-subtle">
              {entry.limit === null
                ? "No limit saved"
                : `${formatMoney(entry.spent, currency)} of ${formatMoney(entry.limit, currency)}`}
            </span>
          </span>
          <span className="shrink-0 text-right">
            <span
              className={cn(
                "block font-money text-sm font-bold",
                entry.limit === null ? "text-fg" : over ? "text-danger" : "text-positive"
              )}
            >
              {formatMoney(entry.limit === null ? entry.spent : over ? entry.over : entry.free, currency)}
            </span>
            <span className="block text-[10px] text-fg-subtle">
              {entry.limit === null ? "used" : over ? "over" : "free"}
            </span>
          </span>
        </span>
        {status && (
          <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
            <ProgressFill percent={status.percentUsed} className={LEVEL_STYLES[status.level].bar} />
          </span>
        )}
      </button>
    </li>
  );
}
