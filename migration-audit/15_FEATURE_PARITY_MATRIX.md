# Feature parity matrix

Status vocabulary is DISCOVERED, DOCUMENTED, IMPLEMENTED, TESTED, VERIFIED and UNRESOLVED. DOCUMENTED means repository evidence and an acceptance specification are available. The existing web test suite does not advance a native status. Remaining live contracts appear below.

| Feature | Native status | Source evidence | Acceptance |
|---|---|---|---|
| F001 · Email sign-in | DOCUMENTED | src/components/auth/LoginForm.tsx | [A001](16_ACCEPTANCE_TEST_CATALOG.md#a001) |
| F002 · Profile and device appearance | DOCUMENTED | src/app/actions/profile.ts; src/components/theme/AppearanceMenu.tsx | [A002](16_ACCEPTANCE_TEST_CATALOG.md#a002) |
| F003 · Sign-out with pending changes | DOCUMENTED | src/components/auth/SignOutButton.tsx | [A003](16_ACCEPTANCE_TEST_CATALOG.md#a003) |
| F004 · Registration, recovery and launch | DOCUMENTED | src/components/auth/RegisterForm.tsx; src/components/auth/ForgotPasswordForm.tsx; src/components/pwa/AppLaunchScreen.tsx | [A004](16_ACCEPTANCE_TEST_CATALOG.md#a004) |
| F005 · Offline navigation and fallback | DOCUMENTED | public/sw.js; src/lib/offline/warmRoutes.ts | [A005](16_ACCEPTANCE_TEST_CATALOG.md#a005) |
| F006 · Owner data readiness and refresh | DOCUMENTED | src/lib/offline/bootstrap.ts; src/components/offline/OfflineDataProvider.tsx | [A006](16_ACCEPTANCE_TEST_CATALOG.md#a006) |
| F007 · Home balance and account summaries | DOCUMENTED | src/components/home/OfflineHomeDashboard.tsx | [A007](16_ACCEPTANCE_TEST_CATALOG.md#a007) |
| F008 · Home cash flow and monthly totals | DOCUMENTED | src/components/home/CashFlowChart.tsx; src/components/home/OfflineHomeDashboard.tsx | [A008](16_ACCEPTANCE_TEST_CATALOG.md#a008) |
| F009 · Home top spending and recent activity | DOCUMENTED | src/components/home/OfflineHomeDashboard.tsx | [A009](16_ACCEPTANCE_TEST_CATALOG.md#a009) |
| F010 · Create account | DOCUMENTED | src/components/accounts/AddAccountModal.tsx; src/app/actions/accounts.ts | [A010](16_ACCEPTANCE_TEST_CATALOG.md#a010) |
| F011 · Edit account and summary membership | DOCUMENTED | src/components/accounts/AccountModals.tsx; src/app/actions/accounts.ts | [A011](16_ACCEPTANCE_TEST_CATALOG.md#a011) |
| F012 · Group and reorder account cards | DOCUMENTED | src/components/accounts/SortableAccountCardList.tsx; src/lib/transactionCardOrder.ts | [A012](16_ACCEPTANCE_TEST_CATALOG.md#a012) |
| F013 · Archive and unarchive | DOCUMENTED | src/components/accounts/ArchivedAccountList.tsx; src/app/actions/accounts.ts | [A013](16_ACCEPTANCE_TEST_CATALOG.md#a013) |
| F014 · Trash and restore | DOCUMENTED | src/components/accounts/AccountTrashList.tsx; src/app/actions/accounts.ts | [A014](16_ACCEPTANCE_TEST_CATALOG.md#a014) |
| F015 · Create income and expense | DOCUMENTED | src/components/transactions/QuickTransactionModal.tsx; src/app/actions/transactions.ts | [A015](16_ACCEPTANCE_TEST_CATALOG.md#a015) |
| F016 · Edit transaction and legacy date | DOCUMENTED | src/app/actions/transactions.ts; src/lib/transactions.ts | [A016](16_ACCEPTANCE_TEST_CATALOG.md#a016) |
| F017 · Delete transaction and review detail | DOCUMENTED | src/components/transactions/TransactionHistory.tsx; src/app/actions/transactions.ts | [A017](16_ACCEPTANCE_TEST_CATALOG.md#a017) |
| F018 · Search, filters and pagination | DOCUMENTED | src/components/transactions/TransactionHistory.tsx | [A018](16_ACCEPTANCE_TEST_CATALOG.md#a018) |
| F019 · Default and custom categories | DOCUMENTED | src/components/categories/CategoryManager.tsx; src/app/actions/categories.ts | [A019](16_ACCEPTANCE_TEST_CATALOG.md#a019) |
| F020 · Category deletion and usage | DOCUMENTED | src/app/actions/categories.ts; src/lib/offline/mutations.ts | [A020](16_ACCEPTANCE_TEST_CATALOG.md#a020) |
| F021 · Report periods and currency | DOCUMENTED | src/lib/reports.ts; src/components/reports/ReportFilters.tsx | [A021](16_ACCEPTANCE_TEST_CATALOG.md#a021) |
| F022 · Report overview and month comparison | DOCUMENTED | src/components/reports/ReportOverview.tsx; src/components/reports/MonthlyComparison.tsx | [A022](16_ACCEPTANCE_TEST_CATALOG.md#a022) |
| F023 · Report category and account breakdowns | DOCUMENTED | src/components/reports/CategoryBreakdown.tsx; src/components/reports/AccountReport.tsx | [A023](16_ACCEPTANCE_TEST_CATALOG.md#a023) |
| F024 · PDF, XLSX and CSV export | DOCUMENTED | src/lib/reportExport/{pdf,xlsx,csv}.ts | [A024](16_ACCEPTANCE_TEST_CATALOG.md#a024) |
| F025 · Export filters and running balances | DOCUMENTED | src/lib/reportExport/{period,build}.ts | [A025](16_ACCEPTANCE_TEST_CATALOG.md#a025) |
| F026 · Export source, file save and sharing | DOCUMENTED | src/lib/reportExport/{runExport,download}.ts | [A026](16_ACCEPTANCE_TEST_CATALOG.md#a026) |
| F027 · Monthly budget | DOCUMENTED | src/lib/budget.ts; src/components/budget/MonthlyBudgetModal.tsx | [A027](16_ACCEPTANCE_TEST_CATALOG.md#a027) |
| F028 · Daily budget allowances | DOCUMENTED | src/components/dailyBudget/DailyBudgetModals.tsx; src/lib/dailyBudget.ts | [A028](16_ACCEPTANCE_TEST_CATALOG.md#a028) |
| F029 · Daily expense tracking | DOCUMENTED | src/components/dailyBudget/DailyBudgetTracker.tsx; src/lib/offline/mutations.ts | [A029](16_ACCEPTANCE_TEST_CATALOG.md#a029) |
| F030 · Subscriptions list, home and lifecycle | DOCUMENTED | src/components/subscriptions/SubscriptionTracker.tsx; src/components/subscriptions/SubscriptionHomeCard.tsx | [A030](16_ACCEPTANCE_TEST_CATALOG.md#a030) |
| F031 · Subscription cycle payment and undo | DOCUMENTED | src/lib/server/syncApply.ts applySubscriptionPayment | [A031](16_ACCEPTANCE_TEST_CATALOG.md#a031) |
| F032 · Bills list, setup and lifecycle | DOCUMENTED | src/components/bills/BillTracker.tsx; src/components/bills/BillModals.tsx | [A032](16_ACCEPTANCE_TEST_CATALOG.md#a032) |
| F033 · Bill paid history and adjustments | DOCUMENTED | src/lib/server/syncApply.ts applyBillPayment; src/components/bills/BillModals.tsx | [A033](16_ACCEPTANCE_TEST_CATALOG.md#a033) |
| F034 · Installment plan and lifecycle | DOCUMENTED | src/components/installments/InstallmentPlanForm.tsx; src/lib/installments.ts | [A034](16_ACCEPTANCE_TEST_CATALOG.md#a034) |
| F035 · Installment details and progress | DOCUMENTED | src/components/installments/InstallmentDetailsModal.tsx; src/components/installments/InstallmentsHomeCard.tsx | [A035](16_ACCEPTANCE_TEST_CATALOG.md#a035) |
| F036 · Installment cash/manual payment and closure | DOCUMENTED | src/lib/installments.ts; src/components/installments/InstallmentPaymentModal.tsx | [A036](16_ACCEPTANCE_TEST_CATALOG.md#a036) |
| F037 · Installment-created expense | DOCUMENTED | supabase/migrations/20261108120000_installments_tracker.sql save_installment_payment | [A037](16_ACCEPTANCE_TEST_CATALOG.md#a037) |
| F038 · Installment-linked expense | DOCUMENTED | src/lib/offline/mutations.ts followLinkedTransaction; src/lib/supabase/installments.ts | [A038](16_ACCEPTANCE_TEST_CATALOG.md#a038) |
| F039 · Installment replay and parent deletion | DOCUMENTED | src/lib/server/syncApply.ts applyInstallmentPlan/applyInstallmentPayment | [A039](16_ACCEPTANCE_TEST_CATALOG.md#a039) |
| F040 · Ledger overview, currencies and Add | DOCUMENTED | src/components/ledger/OverviewView.tsx; src/components/ledger/LedgerAddHost.tsx | [A040](16_ACCEPTANCE_TEST_CATALOG.md#a040) |
| F041 · Ledger people and person detail | DOCUMENTED | src/components/ledger/{PeopleView,PersonForm,PersonDetails}.tsx | [A041](16_ACCEPTANCE_TEST_CATALOG.md#a041) |
| F042 · Ledger recurring group lifecycle | DOCUMENTED | src/components/ledger/{RecurringView,GroupForm,GroupDetails}.tsx | [A042](16_ACCEPTANCE_TEST_CATALOG.md#a042) |
| F043 · Ledger members, effective rates and spans | DOCUMENTED | src/components/ledger/GroupDetails.tsx; src/lib/ledgerRules.ts | [A043](16_ACCEPTANCE_TEST_CATALOG.md#a043) |
| F044 · Ledger generate dues and earlier periods | DOCUMENTED | src/lib/ledger.ts missingRecurringObligations/earlierDueChanges | [A044](16_ACCEPTANCE_TEST_CATALOG.md#a044) |
| F045 · Ledger shared expense and allocations | DOCUMENTED | src/components/ledger/{ExpenseForm,ExpenseDetails}.tsx; src/lib/ledger.ts splitEqually | [A045](16_ACCEPTANCE_TEST_CATALOG.md#a045) |
| F046 · Ledger manual dues and filters | DOCUMENTED | src/components/ledger/{DuesView,ManualDueForm,ObligationParts}.tsx | [A046](16_ACCEPTANCE_TEST_CATALOG.md#a046) |
| F047 · Ledger payments and void | DOCUMENTED | src/components/ledger/{PaymentsView,PaymentModal}.tsx; src/lib/ledger.ts obligationBalance | [A047](16_ACCEPTANCE_TEST_CATALOG.md#a047) |
| F048 · Ledger allocation and advance payment | DOCUMENTED | src/components/ledger/MemberPaymentModal.tsx; src/lib/ledger.ts planMemberPayment | [A048](16_ACCEPTANCE_TEST_CATALOG.md#a048) |
| F049 · Offline ledger graph replay | DOCUMENTED | src/lib/offline/{ledgerMutations,ledgerQueue,ledgerOverlay}.ts | [A049](16_ACCEPTANCE_TEST_CATALOG.md#a049) |
| F050 · Pending operations, retry and discard | DOCUMENTED | src/components/offline/{PendingChangesNotice,SyncReviewSheet}.tsx | [A050](16_ACCEPTANCE_TEST_CATALOG.md#a050) |
| F051 · Termination, restart and lost acknowledgment | DOCUMENTED | src/lib/offline/sync.ts recoverInterrupted/settle | [A051](16_ACCEPTANCE_TEST_CATALOG.md#a051) |
| F052 · Snapshot refresh and remote deletion | DOCUMENTED | src/lib/offline/bootstrap.ts commitSnapshot | [A052](16_ACCEPTANCE_TEST_CATALOG.md#a052) |
| F053 · Conflict resolution and date review | DOCUMENTED | src/lib/server/syncApply.ts lastWriteWins; src/components/offline/SyncReviewSheet.tsx | [A053](16_ACCEPTANCE_TEST_CATALOG.md#a053) |
| F054 · Expired session and owner mismatch | DOCUMENTED | src/app/actions/sync.ts; src/lib/offline/sync.ts | [A054](16_ACCEPTANCE_TEST_CATALOG.md#a054) |
| F055 · Refresh, appearance and performance feedback | DOCUMENTED | src/components/ui/SectionRefreshIndicator.tsx; src/components/perf/PerfOverlay.tsx | [A055](16_ACCEPTANCE_TEST_CATALOG.md#a055) |
| Deployed base schema, access policy and auth behavior | UNRESOLVED | [Open questions](18_UNRESOLVED_QUESTIONS.md) | Two-user staging contract checks |
| Protocol and exact replay across devices | UNRESOLVED | [Sync analysis](10_COMPLETE_SYNC_ENGINE_ANALYSIS.md) | A049–A054 on a disposable backend |
