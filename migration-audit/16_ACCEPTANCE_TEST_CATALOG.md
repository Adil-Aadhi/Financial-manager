# Native acceptance test catalog

Run domain examples against an in-memory SQLite fixture, view interactions on iOS, and cloud contract checks against staging with disposable identities. Every mutation scenario should cover valid and invalid input, optimistic state, relaunch, replay and refresh if applicable. Freeze clock and time zone for deterministic calendar results. Use two users for isolation and two devices for conflicts. Capture the expected graph and exact decimal values from the named web sources and fixtures. Cross-cutting faults include airplane mode, server rejection, local DB errors, loss of acknowledgment, suspension, restart between replay and refresh, and logout during a pull.

### A001

**Email sign-in**. Sign in with a valid password, then use bad credentials. Home is gated until a session is established and auth errors stay in the form.

Basis `src/components/auth/LoginForm.tsx`.

### A002

**Profile and device appearance**. Edit a valid name and each supported currency, then try empty/overlength. Restart and verify theme mode and accent persist, currency updates surfaces, and offline profile cannot submit.

Basis `src/app/actions/profile.ts; src/components/theme/AppearanceMenu.tsx`.

### A003

**Sign-out with pending changes**. Queue a write, start logout and cancel. Confirm Keep data and sign out, sign in as another owner, then exercise same-owner recovery without allowing the other owner to see or replay the queued row. In a separate fixture choose Remove data and verify the owner snapshot and outbox are gone.

Basis `src/components/auth/SignOutButton.tsx`.

### A004

**Registration, recovery and launch**. Exercise immediate and OTP signup, invalid OTP, resend cooldown and recovery through password replacement. Reload a branded launch, toggle reduced motion, and reopen a protected route with and without auth.

Basis `src/components/auth/RegisterForm.tsx; src/components/auth/ForgotPasswordForm.tsx; src/components/pwa/AppLaunchScreen.tsx`.

### A005

**Offline navigation and fallback**. Start cold offline, then warm fixed, account and ledger routes online. Relaunch disconnected. Ready routes open, unavailable data is explained and retry works after reconnect.

Basis `public/sw.js; src/lib/offline/warmRoutes.ts`.

### A006

**Owner data readiness and refresh**. Pull 501+ records and several domains. Interrupt a page and stage a concurrent local edit. Last verified data remains usable and the edit is visible through the next verified replacement.

Basis `src/lib/offline/bootstrap.ts; src/components/offline/OfflineDataProvider.tsx`.

### A007

**Home balance and account summaries**. Use included, excluded, archived, trashed and other-currency accounts. Assert aggregate inclusion rules and local account balance after an offline add.

Basis `src/components/home/OfflineHomeDashboard.tsx`.

### A008

**Home cash flow and monthly totals**. Inject six months with an empty month and negative net. Verify chronological bins spanning a year boundary, chart selection and exact monthly totals.

Basis `src/components/home/CashFlowChart.tsx; src/components/home/OfflineHomeDashboard.tsx`.

### A009

**Home top spending and recent activity**. Create more than five categories and transactions, with an uncategorized row and same-day times. Check rank, percentage, recent scope, order and drill-through.

Basis `src/components/home/OfflineHomeDashboard.tsx`.

### A010

**Create account**. Create with blank opening amount and with a negative opening amount, plus group and inclusion choice. Reject blank name and check the created balance offline and after replay.

Basis `src/components/accounts/AddAccountModal.tsx; src/app/actions/accounts.ts`.

### A011

**Edit account and summary membership**. Change name, opening balance, group and inclusion. Assert account list, Home and Reports update and an unedited legacy group does not get overwritten.

Basis `src/components/accounts/AccountModals.tsx; src/app/actions/accounts.ts`.

### A012

**Group and reorder account cards**. Reorder cards in one group, switch filter/group, restart and switch owner. Confirm saved ordering scope and retain hidden card positions.

Basis `src/components/accounts/SortableAccountCardList.tsx; src/lib/transactionCardOrder.ts`.

### A013

**Archive and unarchive**. Archive, inspect linked history, try a new transaction, edit an existing row in place, and unarchive. Archived accounts retain report and qualified Home contribution.

Basis `src/components/accounts/ArchivedAccountList.tsx; src/app/actions/accounts.ts`.

### A014

**Trash and restore**. Try a wrong confirmation, then CONFIRM. Restore just before expiry and reject at/after the configured boundary. Assert archived/trash distinction and report scope. In staging, invoke the approved scheduled purge fixture and verify account deletion cascades to transactions and the next pull clears the local projection.

Basis `src/components/accounts/AccountTrashList.tsx; src/app/actions/accounts.ts`.

### A015

**Create income and expense**. Use global and account-context add. Reject zero, bad category, invalid date/time and long remark. Commit compatible income and expense offline and verify both balances and unique cloud rows.

Basis `src/components/transactions/QuickTransactionModal.tsx; src/app/actions/transactions.ts`.

### A016

**Edit transaction and legacy date**. Edit description only on a legacy timestamp, then explicitly change date and account. Preserve normalized date on unrelated changes and reject a move into an archived account.

Basis `src/app/actions/transactions.ts; src/lib/transactions.ts`.

### A017

**Delete transaction and review detail**. Open details and cancel delete, then confirm. Verify hard-delete propagation and balance/report changes through reconnect. Managed rows route to their payment controls.

Basis `src/components/transactions/TransactionHistory.tsx; src/app/actions/transactions.ts`.

### A018

**Search, filters and pagination**. Set text, type, category and date filters on more than 40 rows. Check date groups, signed group totals, load more and stable date/time/creation ordering.

Basis `src/components/transactions/TransactionHistory.tsx`.

### A019

**Default and custom categories**. Show default and custom categories by type and icons. Create and rename custom rows, reject duplicate type/name, invalid icon, incompatible type and protected defaults.

Basis `src/components/categories/CategoryManager.tsx; src/app/actions/categories.ts`.

### A020

**Category deletion and usage**. Reject deleting an in-use custom category and deleting any default. Remove reference then delete unreferenced custom row with ordered replay.

Basis `src/app/actions/categories.ts; src/lib/offline/mutations.ts`.

### A021

**Report periods and currency**. Verify all presets, January crossover, custom reverse/invalid/overlong ranges and currencies used in the period; compare UTC boundary rows against Asia/Kolkata buckets.

Basis `src/lib/reports.ts; src/components/reports/ReportFilters.tsx`.

### A022

**Report overview and month comparison**. Compare totals, ratios and zero-filled month bins after offline mutation. Exclude wrong currency and excluded accounts from aggregate.

Basis `src/components/reports/ReportOverview.tsx; src/components/reports/MonthlyComparison.tsx`.

### A023

**Report category and account breakdowns**. Assert category shares and fallback for uncategorized rows, per-account totals and annotations for excluded or trashed activity.

Basis `src/components/reports/CategoryBreakdown.tsx; src/components/reports/AccountReport.tsx`.

### A024

**PDF, XLSX and CSV export**. Parse each generated artifact for counts/amounts, Unicode/escaping, order and zero-activity balances. Exercise multi-currency and long output; verify format-specific metadata.

Basis `src/lib/reportExport/{pdf,xlsx,csv}.ts`.

### A025

**Export filters and running balances**. Test all-time and bounded periods, all modes and excluded toggle with archived and trashed fixtures; include prior activity, repeated timestamps and invalid ranges.

Basis `src/lib/reportExport/{period,build}.ts`.

### A026

**Export source, file save and sharing**. Export with local failed/pending work, offline verified/unverified state and on server. Confirm provenance labels, cancellation and Files/share sheet behavior.

Basis `src/lib/reportExport/{runExport,download}.ts`.

### A027

**Monthly budget**. Set, edit and remove the singleton limit, compare spend just below and at each threshold, and verify excluded and wrong-currency spend treatment from authoritative query/fallback.

Basis `src/lib/budget.ts; src/components/budget/MonthlyBudgetModal.tsx`.

### A028

**Daily budget allowances**. Add, modify and remove a limit including zero; verify effective-date rules, monthly reset, signed carry and no phantom future allowance.

Basis `src/components/dailyBudget/DailyBudgetModals.tsx; src/lib/dailyBudget.ts`.

### A029

**Daily expense tracking**. Record, edit and delete spending, switch month and expand days; validate precision/date/description, and check it has no account-balance side effect.

Basis `src/components/dailyBudget/DailyBudgetTracker.tsx; src/lib/offline/mutations.ts`.

### A030

**Subscriptions list, home and lifecycle**. Create, edit, search, filter, pause, resume, cancel and confirm delete. Check due badges, progress and same-currency monthly estimate.

Basis `src/components/subscriptions/SubscriptionTracker.tsx; src/components/subscriptions/SubscriptionHomeCard.tsx`.

### A031

**Subscription cycle payment and undo**. Mark due paid on a month-end anchor, repeat after lost response and undo the eligible latest cycle. Verify unique due-date history and next date.

Basis `src/lib/server/syncApply.ts applySubscriptionPayment`.

### A032

**Bills list, setup and lifecycle**. Set fixed and variable bills and custom schedules, search and filter lifecycle/category, pause/resume/cancel/delete, and check due reminders and estimates.

Basis `src/components/bills/BillTracker.tsx; src/components/bills/BillModals.tsx`.

### A033

**Bill paid history and adjustments**. Mark a different actual amount paid late, edit/remove payment, filter the cycle month by due date and force a partial remote failure before retry.

Basis `src/lib/server/syncApply.ts applyBillPayment; src/components/bills/BillModals.tsx`.

### A034

**Installment plan and lifecycle**. Create EMI, BNPL and custom plans; verify derived amounts and disallow retroactive edits that break paid schedule. Exercise pause, resume, cancel and confirmed deletion.

Basis `src/components/installments/InstallmentPlanForm.tsx; src/lib/installments.ts`.

### A035

**Installment details and progress**. Verify due offsets, remaining amounts, schedule/history views, deep links and home nudges across active/paused/completed records.

Basis `src/components/installments/InstallmentDetailsModal.tsx; src/components/installments/InstallmentsHomeCard.tsx`.

### A036

**Installment cash/manual payment and closure**. Pay an individual row and close a contiguous remainder. Reject overlaps, verify counts and actual totals, and reopen on valid undo.

Basis `src/lib/installments.ts; src/components/installments/InstallmentPaymentModal.tsx`.

### A037

**Installment-created expense**. Create, edit and undo a payment-created expense under interruption and retry. Assert payment and expense are atomic and generic expense writes are blocked when managed.

Basis `supabase/migrations/20261108120000_installments_tracker.sql save_installment_payment`.

### A038

**Installment-linked expense**. Link eligible existing expense, edit supported linkage data and remove the link or source as allowed. Preserve ownership, amount/payment projection and navigation to the installment.

Basis `src/lib/offline/mutations.ts followLinkedTransaction; src/lib/supabase/installments.ts`.

### A039

**Installment replay and parent deletion**. Queue plan and payment offline, then crash after commit before ack. Retry using same payment and transaction IDs and enforce child/plan deletion constraints.

Basis `src/lib/server/syncApply.ts applyInstallmentPlan/applyInstallmentPayment`.

### A040

**Ledger overview, currencies and Add**. Load two currencies with manual, recurring and shared dues. Verify overview and scoped Add entries and confirm no account total changes.

Basis `src/components/ledger/OverviewView.tsx; src/components/ledger/LedgerAddHost.tsx`.

### A041

**Ledger people and person detail**. Create/edit/inline-pick a person, search, archive/restore, check detail history, and enforce deletion constraints with related activity.

Basis `src/components/ledger/{PeopleView,PersonForm,PersonDetails}.tsx`.

### A042

**Ledger recurring group lifecycle**. Create/edit/stop/reactivate a billing group; test currency lock and deletion with protected dues/history, and confirm generated unpaid dues follow applicable rules.

Basis `src/components/ledger/{RecurringView,GroupForm,GroupDetails}.tsx`.

### A043

**Ledger members, effective rates and spans**. Join, change rates, pause, resume and leave a member across period boundaries. Check effective rates, no duplicate member or open span.

Basis `src/components/ledger/GroupDetails.tsx; src/lib/ledgerRules.ts`.

### A044

**Ledger generate dues and earlier periods**. Generate from two devices and catch up earlier periods. Verify anchored calendar, eligible membership, deterministic IDs, due origins and duplicate handling.

Basis `src/lib/ledger.ts missingRecurringObligations/earlierDueChanges`.

### A045

**Ledger shared expense and allocations**. Split 10.00 among three, then exercise custom/unallocated shares, edit and delete; retained paid history and rounding must match constraints.

Basis `src/components/ledger/{ExpenseForm,ExpenseDetails}.tsx; src/lib/ledger.ts splitEqually`.

### A046

**Ledger manual dues and filters**. Create/edit/delete a manual due. Filter manual dues by status and text. Verify shared and recurring dues appear through their owning screens and respect deletion and payment-dependent protections.

Basis `src/components/ledger/{DuesView,ManualDueForm,ObligationParts}.tsx`.

### A047

**Ledger payments and void**. Record partial and final payments, reject overpayment, edit/void and confirm sums/status/history reconcile across a second device.

Basis `src/components/ledger/{PaymentsView,PaymentModal}.tsx; src/lib/ledger.ts obligationBalance`.

### A048

**Ledger allocation and advance payment**. Apply one amount to oldest outstanding dues, then eligible future periods with advance enabled; assert preview and exact unapplied remainder.

Basis `src/components/ledger/MemberPaymentModal.tsx; src/lib/ledger.ts planMemberPayment`.

### A049

**Offline ledger graph replay**. Create related person/member/due/payment while offline. Reject one related operation and confirm unrelated work makes progress. Verify partial graph recovery.

Basis `src/lib/offline/{ledgerMutations,ledgerQueue,ledgerOverlay}.ts`.

### A050

**Pending operations, retry and discard**. Queue and coalesce unsent edits, pause dependent work on rejection, retry with same ID, discard explicitly then reconcile and clear reviewed conflict.

Basis `src/components/offline/{PendingChangesNotice,SyncReviewSheet}.tsx`.

### A051

**Termination, restart and lost acknowledgment**. Terminate after claim, after server commit and after local acknowledgment. Restart phone/app with network toggles and confirm eventual result without duplicate rows.

Basis `src/lib/offline/sync.ts recoverInterrupted/settle`.

### A052

**Snapshot refresh and remote deletion**. Delete a row remotely, archive another and queue a local edit during pull. Verify atomic refresh, pending overlays and no resurrection or leak of stale rows.

Basis `src/lib/offline/bootstrap.ts commitSnapshot`.

### A053

**Conflict resolution and date review**. Edit the same record on two clients, test skew and old date payload, verify kept-server/local behavior, version rebasing and review. Test retry cap versus transport backoff.

Basis `src/lib/server/syncApply.ts lastWriteWins; src/components/offline/SyncReviewSheet.tsx`.

### A054

**Expired session and owner mismatch**. Expire, revoke or swap the session during a queued batch. Claims return to pending and cloud writes resume only after original owner verification.

Basis `src/app/actions/sync.ts; src/lib/offline/sync.ts`.

### A055

**Refresh, appearance and performance feedback**. Invalidate one domain and trigger reconnect. Confirm appropriate progress/error feedback, no duplicate warm jobs and the opt-in performance overlay remains disabled by default. Verify opt-in and reset controls where the debug overlay is exposed.

Basis `src/components/ui/SectionRefreshIndicator.tsx; src/components/perf/PerfOverlay.tsx`.

Release gates include UI and accessibility parity, finance golden fixtures, protected offline data when a device locks, actual backend RLS with a second owner, concurrent write/replay, and round-trippable parsing of all three report outputs. Each proposed scenario above remains unexecuted for native iOS.
