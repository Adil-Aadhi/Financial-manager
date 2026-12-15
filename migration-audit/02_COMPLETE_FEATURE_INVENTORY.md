# Feature inventory

Account Trash has a database-side hourly purge and transaction cascade after the ten-day restore window. This is part of F014. Account creation supports group and summary inclusion; the UI does not offer a selector for legacy account_type, which the server action defaults to other. See src/components/accounts/AddAccountModal.tsx, src/app/actions/accounts.ts createAccountAction and supabase/migrations/20261105034309_account_trash.sql.

This inventory uses capability groups. Each group has a test specification for its component actions. UI state and route references are in [screen inventory](03_SCREEN_AND_NAVIGATION_INVENTORY.md). Supporting paths in braces identify individual source files.

| ID | Capability | Primary source | Acceptance |
|---|---|---|---|
| F001 | Email sign-in | src/components/auth/LoginForm.tsx | [A001](16_ACCEPTANCE_TEST_CATALOG.md#a001) |
| F002 | Profile and device appearance | src/app/actions/profile.ts; src/components/theme/AppearanceMenu.tsx | [A002](16_ACCEPTANCE_TEST_CATALOG.md#a002) |
| F003 | Sign-out with pending changes | src/components/auth/SignOutButton.tsx | [A003](16_ACCEPTANCE_TEST_CATALOG.md#a003) |
| F004 | Registration, recovery and launch | src/components/auth/RegisterForm.tsx; src/components/auth/ForgotPasswordForm.tsx; src/components/pwa/AppLaunchScreen.tsx | [A004](16_ACCEPTANCE_TEST_CATALOG.md#a004) |
| F005 | Offline navigation and fallback | public/sw.js; src/lib/offline/warmRoutes.ts | [A005](16_ACCEPTANCE_TEST_CATALOG.md#a005) |
| F006 | Owner data readiness and refresh | src/lib/offline/bootstrap.ts; src/components/offline/OfflineDataProvider.tsx | [A006](16_ACCEPTANCE_TEST_CATALOG.md#a006) |
| F007 | Home balance and account summaries | src/components/home/OfflineHomeDashboard.tsx | [A007](16_ACCEPTANCE_TEST_CATALOG.md#a007) |
| F008 | Home cash flow and monthly totals | src/components/home/CashFlowChart.tsx; src/components/home/OfflineHomeDashboard.tsx | [A008](16_ACCEPTANCE_TEST_CATALOG.md#a008) |
| F009 | Home top spending and recent activity | src/components/home/OfflineHomeDashboard.tsx | [A009](16_ACCEPTANCE_TEST_CATALOG.md#a009) |
| F010 | Create account | src/components/accounts/AddAccountModal.tsx; src/app/actions/accounts.ts | [A010](16_ACCEPTANCE_TEST_CATALOG.md#a010) |
| F011 | Edit account and summary membership | src/components/accounts/AccountModals.tsx; src/app/actions/accounts.ts | [A011](16_ACCEPTANCE_TEST_CATALOG.md#a011) |
| F012 | Group and reorder account cards | src/components/accounts/SortableAccountCardList.tsx; src/lib/transactionCardOrder.ts | [A012](16_ACCEPTANCE_TEST_CATALOG.md#a012) |
| F013 | Archive and unarchive | src/components/accounts/ArchivedAccountList.tsx; src/app/actions/accounts.ts | [A013](16_ACCEPTANCE_TEST_CATALOG.md#a013) |
| F014 | Trash and restore | src/components/accounts/AccountTrashList.tsx; src/app/actions/accounts.ts | [A014](16_ACCEPTANCE_TEST_CATALOG.md#a014) |
| F015 | Create income and expense | src/components/transactions/QuickTransactionModal.tsx; src/app/actions/transactions.ts | [A015](16_ACCEPTANCE_TEST_CATALOG.md#a015) |
| F016 | Edit transaction and legacy date | src/app/actions/transactions.ts; src/lib/transactions.ts | [A016](16_ACCEPTANCE_TEST_CATALOG.md#a016) |
| F017 | Delete transaction and review detail | src/components/transactions/TransactionHistory.tsx; src/app/actions/transactions.ts | [A017](16_ACCEPTANCE_TEST_CATALOG.md#a017) |
| F018 | Search, filters and pagination | src/components/transactions/TransactionHistory.tsx | [A018](16_ACCEPTANCE_TEST_CATALOG.md#a018) |
| F019 | Default and custom categories | src/components/categories/CategoryManager.tsx; src/app/actions/categories.ts | [A019](16_ACCEPTANCE_TEST_CATALOG.md#a019) |
| F020 | Category deletion and usage | src/app/actions/categories.ts; src/lib/offline/mutations.ts | [A020](16_ACCEPTANCE_TEST_CATALOG.md#a020) |
| F021 | Report periods and currency | src/lib/reports.ts; src/components/reports/ReportFilters.tsx | [A021](16_ACCEPTANCE_TEST_CATALOG.md#a021) |
| F022 | Report overview and month comparison | src/components/reports/ReportOverview.tsx; src/components/reports/MonthlyComparison.tsx | [A022](16_ACCEPTANCE_TEST_CATALOG.md#a022) |
| F023 | Report category and account breakdowns | src/components/reports/CategoryBreakdown.tsx; src/components/reports/AccountReport.tsx | [A023](16_ACCEPTANCE_TEST_CATALOG.md#a023) |
| F024 | PDF, XLSX and CSV export | src/lib/reportExport/{pdf,xlsx,csv}.ts | [A024](16_ACCEPTANCE_TEST_CATALOG.md#a024) |
| F025 | Export filters and running balances | src/lib/reportExport/{period,build}.ts | [A025](16_ACCEPTANCE_TEST_CATALOG.md#a025) |
| F026 | Export source, file save and sharing | src/lib/reportExport/{runExport,download}.ts | [A026](16_ACCEPTANCE_TEST_CATALOG.md#a026) |
| F027 | Monthly budget | src/lib/budget.ts; src/components/budget/MonthlyBudgetModal.tsx | [A027](16_ACCEPTANCE_TEST_CATALOG.md#a027) |
| F028 | Daily budget allowances | src/components/dailyBudget/DailyBudgetModals.tsx; src/lib/dailyBudget.ts | [A028](16_ACCEPTANCE_TEST_CATALOG.md#a028) |
| F029 | Daily expense tracking | src/components/dailyBudget/DailyBudgetTracker.tsx; src/lib/offline/mutations.ts | [A029](16_ACCEPTANCE_TEST_CATALOG.md#a029) |
| F030 | Subscriptions list, home and lifecycle | src/components/subscriptions/SubscriptionTracker.tsx; src/components/subscriptions/SubscriptionHomeCard.tsx | [A030](16_ACCEPTANCE_TEST_CATALOG.md#a030) |
| F031 | Subscription cycle payment and undo | src/lib/server/syncApply.ts applySubscriptionPayment | [A031](16_ACCEPTANCE_TEST_CATALOG.md#a031) |
| F032 | Bills list, setup and lifecycle | src/components/bills/BillTracker.tsx; src/components/bills/BillModals.tsx | [A032](16_ACCEPTANCE_TEST_CATALOG.md#a032) |
| F033 | Bill paid history and adjustments | src/lib/server/syncApply.ts applyBillPayment; src/components/bills/BillModals.tsx | [A033](16_ACCEPTANCE_TEST_CATALOG.md#a033) |
| F034 | Installment plan and lifecycle | src/components/installments/InstallmentPlanForm.tsx; src/lib/installments.ts | [A034](16_ACCEPTANCE_TEST_CATALOG.md#a034) |
| F035 | Installment details and progress | src/components/installments/InstallmentDetailsModal.tsx; src/components/installments/InstallmentsHomeCard.tsx | [A035](16_ACCEPTANCE_TEST_CATALOG.md#a035) |
| F036 | Installment cash/manual payment and closure | src/lib/installments.ts; src/components/installments/InstallmentPaymentModal.tsx | [A036](16_ACCEPTANCE_TEST_CATALOG.md#a036) |
| F037 | Installment-created expense | supabase/migrations/20261108120000_installments_tracker.sql save_installment_payment | [A037](16_ACCEPTANCE_TEST_CATALOG.md#a037) |
| F038 | Installment-linked expense | src/lib/offline/mutations.ts followLinkedTransaction; src/lib/supabase/installments.ts | [A038](16_ACCEPTANCE_TEST_CATALOG.md#a038) |
| F039 | Installment replay and parent deletion | src/lib/server/syncApply.ts applyInstallmentPlan/applyInstallmentPayment | [A039](16_ACCEPTANCE_TEST_CATALOG.md#a039) |
| F040 | Ledger overview, currencies and Add | src/components/ledger/OverviewView.tsx; src/components/ledger/LedgerAddHost.tsx | [A040](16_ACCEPTANCE_TEST_CATALOG.md#a040) |
| F041 | Ledger people and person detail | src/components/ledger/{PeopleView,PersonForm,PersonDetails}.tsx | [A041](16_ACCEPTANCE_TEST_CATALOG.md#a041) |
| F042 | Ledger recurring group lifecycle | src/components/ledger/{RecurringView,GroupForm,GroupDetails}.tsx | [A042](16_ACCEPTANCE_TEST_CATALOG.md#a042) |
| F043 | Ledger members, effective rates and spans | src/components/ledger/GroupDetails.tsx; src/lib/ledgerRules.ts | [A043](16_ACCEPTANCE_TEST_CATALOG.md#a043) |
| F044 | Ledger generate dues and earlier periods | src/lib/ledger.ts missingRecurringObligations/earlierDueChanges | [A044](16_ACCEPTANCE_TEST_CATALOG.md#a044) |
| F045 | Ledger shared expense and allocations | src/components/ledger/{ExpenseForm,ExpenseDetails}.tsx; src/lib/ledger.ts splitEqually | [A045](16_ACCEPTANCE_TEST_CATALOG.md#a045) |
| F046 | Ledger manual dues and filters | src/components/ledger/{DuesView,ManualDueForm,ObligationParts}.tsx | [A046](16_ACCEPTANCE_TEST_CATALOG.md#a046) |
| F047 | Ledger payments and void | src/components/ledger/{PaymentsView,PaymentModal}.tsx; src/lib/ledger.ts obligationBalance | [A047](16_ACCEPTANCE_TEST_CATALOG.md#a047) |
| F048 | Ledger allocation and advance payment | src/components/ledger/MemberPaymentModal.tsx; src/lib/ledger.ts planMemberPayment | [A048](16_ACCEPTANCE_TEST_CATALOG.md#a048) |
| F049 | Offline ledger graph replay | src/lib/offline/{ledgerMutations,ledgerQueue,ledgerOverlay}.ts | [A049](16_ACCEPTANCE_TEST_CATALOG.md#a049) |
| F050 | Pending operations, retry and discard | src/components/offline/{PendingChangesNotice,SyncReviewSheet}.tsx | [A050](16_ACCEPTANCE_TEST_CATALOG.md#a050) |
| F051 | Termination, restart and lost acknowledgment | src/lib/offline/sync.ts recoverInterrupted/settle | [A051](16_ACCEPTANCE_TEST_CATALOG.md#a051) |
| F052 | Snapshot refresh and remote deletion | src/lib/offline/bootstrap.ts commitSnapshot | [A052](16_ACCEPTANCE_TEST_CATALOG.md#a052) |
| F053 | Conflict resolution and date review | src/lib/server/syncApply.ts lastWriteWins; src/components/offline/SyncReviewSheet.tsx | [A053](16_ACCEPTANCE_TEST_CATALOG.md#a053) |
| F054 | Expired session and owner mismatch | src/app/actions/sync.ts; src/lib/offline/sync.ts | [A054](16_ACCEPTANCE_TEST_CATALOG.md#a054) |
| F055 | Refresh, appearance and performance feedback | src/components/ui/SectionRefreshIndicator.tsx; src/components/perf/PerfOverlay.tsx | [A055](16_ACCEPTANCE_TEST_CATALOG.md#a055) |

Product boundaries established by source searches and explicit comments. src/lib/validation/rules.ts transactionFieldsError and src/lib/reportExport/model.ts describe income and expense only, with no linked transfer pair. The installment link is a payment-to-expense relation. There is no transfer operation, generic recurring transaction engine, transaction restore, attachments, subcategory hierarchy, bulk transaction operation, import, or full database backup/restore in the tracked app. Ledger and daily budget are separate from account activity. Bill/installment reminder settings drive display and scheduling cues. No Local/Web Notification scheduling path was found in the audited sources.
