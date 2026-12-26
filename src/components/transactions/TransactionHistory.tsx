"use client";

import React, { useCallback, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { CalendarDays, Lock, Pencil, Search, SlidersHorizontal, Trash2, X } from "lucide-react";
import { deleteTransactionAction } from "@/app/actions/transactions";
import { markOfflineDataStale } from "@/lib/offline/bootstrap";
import { deleteTransactionLocally, runMutation } from "@/lib/offline/mutations";
import { CategoryTile } from "@/components/categories/CategoryIcon";
import { QuickTransactionModal } from "@/components/transactions/QuickTransactionModal";
import { Alert } from "@/components/ui/Alert";
import { Button, buttonBase, buttonSizes, buttonVariants } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { SectionRefreshIndicator } from "@/components/ui/SectionRefreshIndicator";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import { managedTransactionHref, type ManagedTransactionInfo } from "@/lib/installments";
import type { SupportedCurrency } from "@/lib/supabase/profile";
import {
  normalizeTransactionDate,
  transactionSortValue,
  type TransactionCategoryOption,
  type TransactionRecord,
  type TransactionType,
} from "@/lib/transactions";
import { toastSaved } from "@/lib/toast";
import { useListChanges } from "@/lib/useListChanges";

type TransactionFilter = "all" | TransactionType;
const SWIPE_ACTION_WIDTH = 84;
const SWIPE_REVEAL_THRESHOLD = 36;
const TRANSACTION_PAGE_SIZE = 40;

interface SwipeGesture {
  pointerId: number;
  startX: number;
  startY: number;
  startOffset: number;
  axis: "horizontal" | "vertical" | null;
}

function localDateKey(offsetDays = 0) {
  return normalizeTransactionDate(
    new Date(Date.now() + offsetDays * 86_400_000).toISOString()
  )!;
}

function formatDayHeading(value: string) {
  if (!value) return "Undated";
  if (value === localDateKey()) return "Today";
  if (value === localDateKey(-1)) return "Yesterday";

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(date.getTime())) return "Undated";

  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: String(year) === localDateKey().slice(0, 4) ? undefined : "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatTransactionTime(value: string | null) {
  if (!value) return null;
  const [hours, minutes] = value.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function signedAmount(transaction: TransactionRecord, currency: SupportedCurrency) {
  const prefix = transaction.type === "income" ? "+" : "−";
  return `${prefix}${formatMoney(Number(transaction.amount) || 0, currency)}`;
}

function signedTotal(total: number, currency: SupportedCurrency) {
  const prefix = total > 0 ? "+" : total < 0 ? "−" : "";
  return `${prefix}${formatMoney(Math.abs(total), currency)}`;
}

export function TransactionHistory({
  transactions,
  currency,
  categories,
  managed,
}: {
  transactions: TransactionRecord[];
  currency: SupportedCurrency;
  categories: TransactionCategoryOption[];
  /** Installment-generated expenses: view only here, changed from the Installments page. */
  managed?: Map<string, ManagedTransactionInfo>;
}) {
  const [filter, setFilter] = useState<TransactionFilter>("all");
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [draftStartDate, setDraftStartDate] = useState("");
  const [draftEndDate, setDraftEndDate] = useState("");
  const [draftCategoryId, setDraftCategoryId] = useState("");
  const [editingTransaction, setEditingTransaction] = useState<TransactionRecord | null>(null);
  const [deletingTransaction, setDeletingTransaction] = useState<TransactionRecord | null>(null);
  const [viewingManaged, setViewingManaged] = useState<{ transaction: TransactionRecord; info: ManagedTransactionInfo } | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(TRANSACTION_PAGE_SIZE);

  // A deleted row stays for a moment so it can collapse; a new one gets a brief highlight.
  const { added, leaving } = useListChanges(transactions);
  const leavingIds = useMemo(() => new Set(leaving.map((transaction) => transaction.id)), [leaving]);

  const visibleTransactions = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return [...transactions, ...leaving]
      .filter((transaction) => filter === "all" || transaction.type === filter)
      .filter((transaction) =>
        query
          ? `${transaction.description ?? ""} ${transaction.category?.name ?? ""}`
              .toLocaleLowerCase()
              .includes(query)
          : true
      )
      .filter((transaction) => !categoryId || transaction.category_id === categoryId)
      .filter((transaction) => {
        const date = normalizeTransactionDate(transaction.transaction_date);
        if (!date) return !startDate && !endDate;
        return (!startDate || date >= startDate) && (!endDate || date <= endDate);
      })
      .sort((a, b) => transactionSortValue(b).localeCompare(transactionSortValue(a)));
  }, [categoryId, endDate, filter, leaving, search, startDate, transactions]);

  const groups = useMemo(() => {
    const byDay = new Map<string, { items: TransactionRecord[]; total: number }>();
    for (const transaction of visibleTransactions) {
      const key = normalizeTransactionDate(transaction.transaction_date) ?? "";
      const group = byDay.get(key) ?? { items: [], total: 0 };
      const value = Number(transaction.amount) || 0;
      group.items.push(transaction);
      if (!leavingIds.has(transaction.id)) group.total += transaction.type === "income" ? value : -value;
      byDay.set(key, group);
    }
    return [...byDay.entries()];
  }, [leavingIds, visibleTransactions]);

  const renderedGroups = useMemo(() => {
    let remaining = visibleLimit;
    const rendered: typeof groups = [];
    for (const [day, group] of groups) {
      if (remaining <= 0) break;
      const items = group.items.slice(0, remaining);
      rendered.push([day, { ...group, items }]);
      remaining -= items.length;
    }
    return rendered;
  }, [groups, visibleLimit]);

  const handleEdit = useCallback(
    (transaction: TransactionRecord, info?: ManagedTransactionInfo) => {
      if (info) setViewingManaged({ transaction, info });
      else setEditingTransaction(transaction);
    },
    []
  );
  const handleDelete = useCallback(
    (transaction: TransactionRecord) => setDeletingTransaction(transaction),
    []
  );

  const hasAdvancedFilter = Boolean(startDate || endDate || categoryId);
  const hasFilters = Boolean(search || hasAdvancedFilter || filter !== "all");
  const invalidDraftRange = Boolean(
    draftStartDate && draftEndDate && draftStartDate > draftEndDate
  );

  const openFilters = () => {
    setDraftStartDate(startDate);
    setDraftEndDate(endDate);
    setDraftCategoryId(categoryId);
    setIsFilterOpen(true);
  };

  const applyFilters = () => {
    if (invalidDraftRange) return;
    setStartDate(draftStartDate);
    setEndDate(draftEndDate);
    setCategoryId(draftCategoryId);
    setVisibleLimit(TRANSACTION_PAGE_SIZE);
    setIsFilterOpen(false);
  };

  return (
    <>
      <div className="relative space-y-4">
        <SectionRefreshIndicator scope="transactions" className="absolute -top-5 right-0" />

        {/* Search + filters */}
        <div className="space-y-3">
          <div className="flex gap-2">
            <label className="glass-track flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full px-3.5 focus-within:border-accent/60">
              <Search className="h-4 w-4 shrink-0 text-fg-subtle" aria-hidden="true" />
              <span className="sr-only">Search transactions</span>
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setVisibleLimit(TRANSACTION_PAGE_SIZE);
                }}
                placeholder="Search"
                className="w-full min-w-0 bg-transparent text-base text-fg outline-none placeholder:text-fg-subtle sm:text-sm"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setVisibleLimit(TRANSACTION_PAGE_SIZE);
                  }}
                  aria-label="Clear search"
                  className="cursor-pointer text-fg-subtle hover:text-fg"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>
            <button
              type="button"
              onClick={openFilters}
              aria-haspopup="dialog"
              aria-label="Filter transactions"
              className={cn(
                "relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors",
                hasAdvancedFilter
                  ? "border-accent/40 bg-accent-soft text-accent"
                  : "border-line bg-glass-input text-fg-muted hover:text-fg"
              )}
            >
              <SlidersHorizontal className="h-4 w-4" />
              {hasAdvancedFilter && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent" />
              )}
            </button>
          </div>

          <div role="tablist" aria-label="Filter transactions" className="no-scrollbar flex gap-2 overflow-x-auto">
            {(["all", "income", "expense"] as const).map((option) => {
              const active = filter === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilter(option);
                    setVisibleLimit(TRANSACTION_PAGE_SIZE);
                  }}
                  className={cn(
                    "h-8 shrink-0 cursor-pointer rounded-full border px-3.5 text-xs font-semibold capitalize transition-all duration-200",
                    active
                      ? option === "income"
                        ? "border-positive/30 bg-positive/12 text-positive"
                        : option === "expense"
                          ? "border-danger/30 bg-danger/10 text-danger"
                          : "border-transparent bg-brand text-accent-fg shadow-glow"
                      : "border-line bg-glass-input text-fg-muted hover:text-fg"
                  )}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        {groups.length === 0 ? (
          <EmptyState
            icon={<CalendarDays className="h-5 w-5" />}
            title={hasFilters ? "No matches" : "No transactions yet"}
            description={hasFilters ? "Try another filter." : "Tap + to add one."}
            className="py-10"
          />
        ) : (
          <div className="space-y-4">
            {renderedGroups.map(([day, group]) => (
              <section key={day || "undated"} aria-label={formatDayHeading(day)}>
                <header className="mb-1.5 flex items-center justify-between px-1 text-xs">
                  <h3 className="font-semibold text-fg-muted">{formatDayHeading(day)}</h3>
                  <span
                    className={cn(
                      "font-money font-medium",
                      group.total > 0 ? "text-positive" : group.total < 0 ? "text-danger" : "text-fg-subtle"
                    )}
                  >
                    {signedTotal(group.total, currency)}
                  </span>
                </header>
                <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-glass-hover">
                  {group.items.map((transaction) => (
                    <TransactionRow
                      key={transaction.id}
                      transaction={transaction}
                      currency={currency}
                      managed={managed?.get(transaction.id)}
                      isNew={added.has(transaction.id)}
                      isLeaving={leavingIds.has(transaction.id)}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                    />
                  ))}
                </ul>
              </section>
            ))}
            {visibleLimit < visibleTransactions.length && (
              <div className="flex flex-col items-center gap-2 pt-1">
                <p className="text-xs text-fg-subtle">
                  Showing {visibleLimit} of {visibleTransactions.length} transactions
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setVisibleLimit((limit) => limit + TRANSACTION_PAGE_SIZE)}
                >
                  Load more
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      <Modal
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        title="Filter transactions"
        description="Choose a date range or category."
        size="md"
      >
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <Input
              label="From"
              type="date"
              value={draftStartDate}
              max={draftEndDate || undefined}
              onChange={(event) => setDraftStartDate(event.target.value)}
              className="text-base sm:text-sm"
            />
            <Input
              label="To"
              type="date"
              value={draftEndDate}
              min={draftStartDate || undefined}
              onChange={(event) => setDraftEndDate(event.target.value)}
              className="text-base sm:text-sm"
            />
          </div>

          {invalidDraftRange && (
            <Alert variant="warning">The end date must be on or after the start date.</Alert>
          )}

          <div>
            <p className="mb-2 text-[13px] font-medium text-fg-muted">Category</p>
            <button
              type="button"
              onClick={() => setDraftCategoryId("")}
              className={cn(
                "mb-3 h-9 cursor-pointer rounded-full border px-4 text-xs font-semibold transition-colors",
                !draftCategoryId
                  ? "border-transparent bg-brand text-accent-fg shadow-glow"
                  : "border-line bg-glass-input text-fg-muted hover:text-fg"
              )}
            >
              All categories
            </button>

            <div className="space-y-4">
              {(["income", "expense"] as const).map((categoryType) => {
                const typeCategories = categories.filter(
                  (category) => category.type === categoryType
                );
                if (typeCategories.length === 0) return null;

                return (
                  <section key={categoryType}>
                    <h3 className="mb-2 text-xs font-semibold capitalize text-fg-subtle">
                      {categoryType}
                    </h3>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {typeCategories.map((category) => {
                        const selected = draftCategoryId === category.id;
                        return (
                          <button
                            key={category.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setDraftCategoryId(category.id)}
                            className={cn(
                              "flex min-w-0 cursor-pointer flex-col items-center gap-1.5 rounded-2xl border p-2 text-center transition-colors",
                              selected
                                ? "border-accent/50 bg-accent-soft text-accent"
                                : "border-line bg-glass-input text-fg-muted hover:border-line-strong hover:text-fg"
                            )}
                          >
                            <CategoryTile icon={category.icon} size="sm" />
                            <span className="w-full truncate text-[11px] font-medium">
                              {category.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-line pt-4">
            <Button
              variant="secondary"
              size="lg"
              onClick={() => {
                setDraftStartDate("");
                setDraftEndDate("");
                setDraftCategoryId("");
              }}
            >
              Reset
            </Button>
            <Button size="lg" onClick={applyFilters} disabled={invalidDraftRange}>
              Apply filters
            </Button>
          </div>
        </div>
      </Modal>

      {editingTransaction && (
        <QuickTransactionModal
          key={editingTransaction.id}
          isOpen
          transaction={editingTransaction}
          onClose={() => setEditingTransaction(null)}
          onDelete={() => {
            setDeletingTransaction(editingTransaction);
            setEditingTransaction(null);
          }}
        />
      )}

      {viewingManaged && (
        <ManagedTransactionModal
          transaction={viewingManaged.transaction}
          info={viewingManaged.info}
          currency={currency}
          onClose={() => setViewingManaged(null)}
        />
      )}

      {deletingTransaction && (
        <DeleteTransactionModal
          key={deletingTransaction.id}
          transaction={deletingTransaction}
          currency={currency}
          onClose={() => setDeletingTransaction(null)}
          onDeleted={(queued) => toastSaved("Transaction deleted", queued)}
        />
      )}
    </>
  );
}

/** Tap the row to edit (delete lives in the edit sheet). Hover icons on desktop. */
const TransactionRow = React.memo(function TransactionRow({
  transaction,
  currency,
  managed,
  isNew,
  isLeaving,
  onEdit,
  onDelete,
}: {
  transaction: TransactionRecord;
  currency: SupportedCurrency;
  managed?: ManagedTransactionInfo;
  isNew: boolean;
  isLeaving: boolean;
  onEdit: (transaction: TransactionRecord, managed?: ManagedTransactionInfo) => void;
  onDelete: (transaction: TransactionRecord) => void;
}) {
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const gestureRef = useRef<SwipeGesture | null>(null);
  const suppressClickRef = useRef(false);
  const income = transaction.type === "income";
  const title = transaction.description || transaction.category?.name || (income ? "Income" : "Expense");
  const time = formatTransactionTime(transaction.transaction_time);
  const meta = [transaction.description ? transaction.category?.name : null, time]
    .filter(Boolean)
    .join(" · ");

  const swipeEnabled = () => !managed && window.matchMedia("(max-width: 639px)").matches;

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!swipeEnabled()) return;
    gestureRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startOffset: swipeOffset,
      axis: null,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const gesture = gestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - gesture.startX;
    const deltaY = event.clientY - gesture.startY;
    if (!gesture.axis) {
      if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 6) return;
      gesture.axis = Math.abs(deltaX) > Math.abs(deltaY) * 1.2 ? "horizontal" : "vertical";
      if (gesture.axis === "horizontal") {
        event.currentTarget.setPointerCapture(event.pointerId);
        setIsSwiping(true);
      }
    }

    if (gesture.axis !== "horizontal") return;
    event.preventDefault();
    setSwipeOffset(Math.max(-SWIPE_ACTION_WIDTH, Math.min(0, gesture.startOffset + deltaX)));
  };

  const finishSwipe = (event: React.PointerEvent<HTMLButtonElement>, cancelled = false) => {
    const gesture = gestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    gestureRef.current = null;
    setIsSwiping(false);

    if (gesture.axis !== "horizontal") return;
    suppressClickRef.current = true;
    requestAnimationFrame(() => {
      suppressClickRef.current = false;
    });

    if (cancelled) {
      setSwipeOffset(gesture.startOffset);
      return;
    }

    const deltaX = event.clientX - gesture.startX;
    const finalOffset = Math.max(-SWIPE_ACTION_WIDTH, Math.min(0, gesture.startOffset + deltaX));
    setSwipeOffset(finalOffset <= -SWIPE_REVEAL_THRESHOLD ? -SWIPE_ACTION_WIDTH : 0);
  };

  const revealed = swipeOffset < 0;
  /** 0 to 1: how far the row is swiped open. Delete fades in with the finger. */
  const revealProgress = Math.abs(swipeOffset) / SWIPE_ACTION_WIDTH;

  return (
    <li
      inert={isLeaving}
      className={cn(
        "group relative flex items-center overflow-hidden",
        isNew && "row-fresh",
        isLeaving && "animate-row-out"
      )}
    >
      {!managed && (
        <div
          className={cn(
            "absolute inset-y-0 right-0 flex w-[84px] items-stretch border-l border-danger/20 bg-danger/12 sm:hidden",
            !revealed && "pointer-events-none",
            !isSwiping && "transition-opacity duration-200"
          )}
          style={{ opacity: revealProgress }}
          aria-hidden={!revealed}
        >
          <button
            type="button"
            tabIndex={revealed ? 0 : -1}
            onClick={() => {
              setSwipeOffset(0);
              onDelete(transaction);
            }}
            aria-label={`Delete ${title}`}
            className="flex w-full touch-manipulation cursor-pointer flex-col items-center justify-center gap-1 text-[11px] font-semibold text-danger"
          >
            <Trash2
              className={cn("h-4 w-4", !isSwiping && "transition-transform duration-200")}
              style={{ transform: `scale(${0.7 + 0.3 * revealProgress})` }}
              aria-hidden="true"
            />
            Delete
          </button>
        </div>
      )}
      <button
        type="button"
        onClick={() => {
          if (suppressClickRef.current) return;
          onEdit(transaction, managed);
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => finishSwipe(event)}
        onPointerCancel={(event) => finishSwipe(event, true)}
        aria-label={managed ? `View ${title} (managed by Installments)` : `Edit ${title}`}
        style={swipeOffset ? { transform: `translate3d(${swipeOffset}px, 0, 0)` } : undefined}
        className={cn(
          "relative z-10 flex min-w-0 flex-1 touch-pan-y cursor-pointer items-center gap-3 bg-canvas px-3 py-2.5 text-left sm:bg-transparent sm:px-4 sm:py-3",
          // On phones the row covers Delete, so its pressed colour has to be solid.
          "active:bg-canvas-pressed sm:hover:bg-glass-hover sm:active:bg-glass-hover",
          !isSwiping && "transition-[transform,background-color] duration-200"
        )}
      >
        <CategoryTile icon={transaction.category?.icon} size="md" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-fg">{title}</p>
          {meta && <p className="mt-0.5 truncate text-[11px] text-fg-subtle">{meta}</p>}
          {managed && (
            <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-accent">
              <Lock className="h-3 w-3" aria-hidden="true" />
              Managed by Installments
            </p>
          )}
        </div>
        <p
          className={cn(
            "shrink-0 font-money text-[13px] font-semibold sm:text-sm",
            income ? "text-positive" : "text-danger"
          )}
        >
          {signedAmount(transaction, currency)}
        </p>
      </button>
      {!managed && <div className="hidden shrink-0 gap-1 pr-3 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 lg:flex">
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => onEdit(transaction)} aria-label={`Edit ${title}`}>
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 text-danger hover:bg-danger/10 hover:text-danger"
          onClick={() => onDelete(transaction)}
          aria-label={`Delete ${title}`}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>}
    </li>
  );
});

function DeleteTransactionModal({
  transaction,
  currency,
  onClose,
  onDeleted,
}: {
  transaction: TransactionRecord;
  currency: SupportedCurrency;
  onClose: () => void;
  onDeleted: (queued: boolean) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    setError(null);
    startTransition(async () => {
      const result = await runMutation({
        local: (ownerId) => deleteTransactionLocally(ownerId, transaction.id),
        remote: () => deleteTransactionAction(transaction.id),
      });
      if (!result.success) {
        setError(result.error ?? "Unable to delete this transaction.");
        return;
      }
      onClose();
      onDeleted(result.queued);
      if (result.queued) return;
      markOfflineDataStale(["transactions", "accounts", "dashboard", "installments"]);
    });
  };

  return (
    <Modal isOpen onClose={onClose} title="Delete transaction?" description="This can't be undone." size="sm">
      <div className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}
        <div className="flex items-center gap-3 rounded-2xl border border-danger/25 bg-danger/8 p-3.5">
          <CategoryTile icon={transaction.category?.icon} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-fg">
              {transaction.description || transaction.category?.name || "Transaction"}
            </p>
            <p
              className={cn(
                "mt-0.5 font-money text-base font-semibold",
                transaction.type === "income" ? "text-positive" : "text-danger"
              )}
            >
              {signedAmount(transaction, currency)}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" size="lg" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button variant="danger" size="lg" onClick={handleDelete} isLoading={isPending}>
            {isPending ? "Deleting…" : "Delete"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

/** Read-only view of an installment-generated expense, with a way to its installment payment. */
function ManagedTransactionModal({
  transaction,
  info,
  currency,
  onClose,
}: {
  transaction: TransactionRecord;
  info: ManagedTransactionInfo;
  currency: SupportedCurrency;
  onClose: () => void;
}) {
  const date = normalizeTransactionDate(transaction.transaction_date);
  const time = formatTransactionTime(transaction.transaction_time);
  const installment =
    info.kind === "closure"
      ? `Early closure ${info.coversThrough > info.installmentNumber ? `${info.installmentNumber}–${info.coversThrough}` : info.installmentNumber}/${info.installmentCount}`
      : `Installment ${info.installmentNumber}/${info.installmentCount}`;
  return (
    <Modal isOpen onClose={onClose} title="Installment expense" description="Managed by Installments" size="sm">
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-glass-hover p-3.5">
          <CategoryTile icon={transaction.category?.icon} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-fg">{transaction.description || transaction.category?.name || "Expense"}</p>
            <p className="truncate text-xs text-fg-subtle">
              {[transaction.category?.name, date ? formatDayHeading(date) : null, time].filter(Boolean).join(" · ")}
            </p>
          </div>
          <p className="shrink-0 font-money text-base font-semibold text-danger">{signedAmount(transaction, currency)}</p>
        </div>
        <p className="flex gap-2 rounded-xl border border-line bg-glass-input p-3 text-xs leading-relaxed text-fg-muted">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
          <span>
            Recorded by {info.planName} · {installment}. To change its amount, date or account, or to remove it, edit or undo the payment in Installments so the payment and this expense stay in step.
          </span>
        </p>
        <Link
          href={managedTransactionHref(info)}
          className={cn(buttonBase, buttonVariants.primary, buttonSizes.lg, "w-full")}
        >
          Open in Installments
        </Link>
      </div>
    </Modal>
  );
}
