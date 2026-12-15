# Source file reference index

Audited revision **f9fc913**. Tracked files grouped by responsibility. Select named functions and exact Data API line references support the thematic documents. Local build output and installed dependencies are not product source. Environment files are outside this index.

## App routes and server actions

- [src/app/(protected)/accounts/[id]/page.tsx](../src/app/%28protected%29/accounts/%5Bid%5D/page.tsx)
- [src/app/(protected)/accounts/archived/page.tsx](../src/app/%28protected%29/accounts/archived/page.tsx)
- [src/app/(protected)/bills/page.tsx](../src/app/%28protected%29/bills/page.tsx)
- [src/app/(protected)/categories/page.tsx](../src/app/%28protected%29/categories/page.tsx)
- [src/app/(protected)/daily-budget/page.tsx](../src/app/%28protected%29/daily-budget/page.tsx)
- [src/app/(protected)/home/page.tsx](../src/app/%28protected%29/home/page.tsx)
- [src/app/(protected)/installments/page.tsx](../src/app/%28protected%29/installments/page.tsx)
- [src/app/(protected)/layout.tsx](../src/app/%28protected%29/layout.tsx)
- [src/app/(protected)/ledger/dues/page.tsx](../src/app/%28protected%29/ledger/dues/page.tsx)
- [src/app/(protected)/ledger/expenses/page.tsx](../src/app/%28protected%29/ledger/expenses/page.tsx)
- [src/app/(protected)/ledger/layout.tsx](../src/app/%28protected%29/ledger/layout.tsx)
- [src/app/(protected)/ledger/page.tsx](../src/app/%28protected%29/ledger/page.tsx)
- [src/app/(protected)/ledger/payments/page.tsx](../src/app/%28protected%29/ledger/payments/page.tsx)
- [src/app/(protected)/ledger/people/page.tsx](../src/app/%28protected%29/ledger/people/page.tsx)
- [src/app/(protected)/ledger/recurring/page.tsx](../src/app/%28protected%29/ledger/recurring/page.tsx)
- [src/app/(protected)/reports/page.tsx](../src/app/%28protected%29/reports/page.tsx)
- [src/app/(protected)/settings/page.tsx](../src/app/%28protected%29/settings/page.tsx)
- [src/app/(protected)/subscriptions/page.tsx](../src/app/%28protected%29/subscriptions/page.tsx)
- [src/app/(protected)/transactions/page.tsx](../src/app/%28protected%29/transactions/page.tsx)
- [src/app/(protected)/trash/page.tsx](../src/app/%28protected%29/trash/page.tsx)
- [src/app/actions/accounts.test.ts](../src/app/actions/accounts.test.ts)
- [src/app/actions/accounts.ts](../src/app/actions/accounts.ts) · `CreateAccountInput`, `CreateAccountResult`, `UpdateAccountInput`, `AccountActionResult`, `revalidateAccountViews`, `getAccountActionContext`, `createAccountAction`
- [src/app/actions/auth.ts](../src/app/actions/auth.ts) · `logoutAction`
- [src/app/actions/bills.ts](../src/app/actions/bills.ts) · `runOne`, `BillActionInput`, `billPayload`, `createBillAction`, `updateBillAction`, `setBillLifecycleAction`, `deleteBillAction`
- [src/app/actions/budget.ts](../src/app/actions/budget.ts) · `BudgetActionResult`, `saveMonthlyBudgetAction`, `deleteMonthlyBudgetAction`
- [src/app/actions/categories.ts](../src/app/actions/categories.ts) · `CategoryActionInput`, `CategoryActionResult`, `validateCategoryInput`, `getCategoryActionContext`, `categoryErrorMessage`, `createCategoryAction`, `updateCategoryAction`
- [src/app/actions/dailyBudget.ts](../src/app/actions/dailyBudget.ts) · `DailyBudgetActionResult`, `runOne`, `addDailyExpenseAction`, `updateDailyExpenseAction`, `deleteDailyExpenseAction`, `setDailyLimitAction`, `deleteDailyLimitAction`
- [src/app/actions/installments.ts](../src/app/actions/installments.ts) · `runOne`, `InstallmentPlanActionInput`, `planPayload`, `createInstallmentPlanAction`, `updateInstallmentPlanAction`, `setInstallmentPlanLifecycleAction`, `deleteInstallmentPlanAction`
- [src/app/actions/ledger.ts](../src/app/actions/ledger.ts) · `ledgerOperationsAction`
- [src/app/actions/profile.ts](../src/app/actions/profile.ts) · `UpdateProfileInput`, `UpdateProfileResponse`, `updateProfile`
- [src/app/actions/subscriptions.ts](../src/app/actions/subscriptions.ts) · `runOne`, `SubscriptionActionInput`, `payload`, `createSubscriptionAction`, `updateSubscriptionAction`, `setSubscriptionLifecycleAction`, `deleteSubscriptionAction`
- [src/app/actions/sync.ts](../src/app/actions/sync.ts) · `syncOutboxAction`
- [src/app/actions/transactions-installments.test.ts](../src/app/actions/transactions-installments.test.ts)
- [src/app/actions/transactions.ts](../src/app/actions/transactions.ts) · `TransactionActionInput`, `TransactionActionResult`, `TransactionOptionsResult`, `isTransactionType`, `getTransactionContext`, `revalidateTransactionViews`, `getTransactionFormOptionsAction`
- [src/app/forgot-password/page.tsx](../src/app/forgot-password/page.tsx)
- [src/app/globals.css](../src/app/globals.css)
- [src/app/icon.png](../src/app/icon.png)
- [src/app/layout.tsx](../src/app/layout.tsx)
- [src/app/login/page.tsx](../src/app/login/page.tsx)
- [src/app/manifest.ts](../src/app/manifest.ts)
- [src/app/offline/page.tsx](../src/app/offline/page.tsx)
- [src/app/page.tsx](../src/app/page.tsx)
- [src/app/register/page.tsx](../src/app/register/page.tsx)

## Components and hooks

- [src/components/accounts/AccountFABRegistrar.tsx](../src/components/accounts/AccountFABRegistrar.tsx)
- [src/components/accounts/AccountGroupSelector.tsx](../src/components/accounts/AccountGroupSelector.tsx)
- [src/components/accounts/AccountList.tsx](../src/components/accounts/AccountList.tsx)
- [src/components/accounts/AccountModals.tsx](../src/components/accounts/AccountModals.tsx)
- [src/components/accounts/AccountTrashList.tsx](../src/components/accounts/AccountTrashList.tsx)
- [src/components/accounts/AddAccountButton.tsx](../src/components/accounts/AddAccountButton.tsx)
- [src/components/accounts/AddAccountModal.tsx](../src/components/accounts/AddAccountModal.tsx)
- [src/components/accounts/ArchivedAccountList.tsx](../src/components/accounts/ArchivedAccountList.tsx)
- [src/components/accounts/OfflineAccountDetails.tsx](../src/components/accounts/OfflineAccountDetails.tsx)
- [src/components/accounts/OfflineAccountList.tsx](../src/components/accounts/OfflineAccountList.tsx)
- [src/components/accounts/OfflineAccountTrashList.tsx](../src/components/accounts/OfflineAccountTrashList.tsx)
- [src/components/accounts/SortableAccountCardList.tsx](../src/components/accounts/SortableAccountCardList.tsx)
- [src/components/accounts/archiveAccount.ts](../src/components/accounts/archiveAccount.ts)
- [src/components/auth/AuthLayout.tsx](../src/components/auth/AuthLayout.tsx)
- [src/components/auth/AuthStepHeader.tsx](../src/components/auth/AuthStepHeader.tsx)
- [src/components/auth/AuthenticatedAppProvider.tsx](../src/components/auth/AuthenticatedAppProvider.tsx)
- [src/components/auth/BrandLogo.tsx](../src/components/auth/BrandLogo.tsx)
- [src/components/auth/ForgotPasswordForm.tsx](../src/components/auth/ForgotPasswordForm.tsx)
- [src/components/auth/LoginForm.tsx](../src/components/auth/LoginForm.tsx)
- [src/components/auth/RegisterForm.tsx](../src/components/auth/RegisterForm.tsx)
- [src/components/auth/SignOutButton.tsx](../src/components/auth/SignOutButton.tsx)
- [src/components/bills/BillCard.tsx](../src/components/bills/BillCard.tsx)
- [src/components/bills/BillIcon.tsx](../src/components/bills/BillIcon.tsx)
- [src/components/bills/BillModals.tsx](../src/components/bills/BillModals.tsx)
- [src/components/bills/BillTracker.tsx](../src/components/bills/BillTracker.tsx)
- [src/components/bills/BillsHomeCard.tsx](../src/components/bills/BillsHomeCard.tsx)
- [src/components/bills/useBills.ts](../src/components/bills/useBills.ts)
- [src/components/budget/MonthlyBudgetCard.tsx](../src/components/budget/MonthlyBudgetCard.tsx)
- [src/components/budget/MonthlyBudgetModal.tsx](../src/components/budget/MonthlyBudgetModal.tsx)
- [src/components/categories/AddCategoryButton.tsx](../src/components/categories/AddCategoryButton.tsx)
- [src/components/categories/CategoriesPageContent.tsx](../src/components/categories/CategoriesPageContent.tsx)
- [src/components/categories/CategoryIcon.tsx](../src/components/categories/CategoryIcon.tsx)
- [src/components/categories/CategoryManager.tsx](../src/components/categories/CategoryManager.tsx)
- [src/components/categories/CategoryModals.tsx](../src/components/categories/CategoryModals.tsx)
- [src/components/categories/OfflineCategoryManager.tsx](../src/components/categories/OfflineCategoryManager.tsx)
- [src/components/dailyBudget/DailyBudgetHomeCard.tsx](../src/components/dailyBudget/DailyBudgetHomeCard.tsx)
- [src/components/dailyBudget/DailyBudgetModals.tsx](../src/components/dailyBudget/DailyBudgetModals.tsx)
- [src/components/dailyBudget/DailyBudgetTracker.tsx](../src/components/dailyBudget/DailyBudgetTracker.tsx)
- [src/components/dailyBudget/TodayProgress.tsx](../src/components/dailyBudget/TodayProgress.tsx)
- [src/components/dailyBudget/format.ts](../src/components/dailyBudget/format.ts)
- [src/components/dailyBudget/useDailyBudget.ts](../src/components/dailyBudget/useDailyBudget.ts)
- [src/components/home/CashFlowChart.tsx](../src/components/home/CashFlowChart.tsx)
- [src/components/home/OfflineHomeDashboard.tsx](../src/components/home/OfflineHomeDashboard.tsx)
- [src/components/home/cashFlow.test.ts](../src/components/home/cashFlow.test.ts)
- [src/components/installments/InstallmentCard.tsx](../src/components/installments/InstallmentCard.tsx)
- [src/components/installments/InstallmentDetailsModal.tsx](../src/components/installments/InstallmentDetailsModal.tsx)
- [src/components/installments/InstallmentIcon.tsx](../src/components/installments/InstallmentIcon.tsx)
- [src/components/installments/InstallmentPaymentModal.tsx](../src/components/installments/InstallmentPaymentModal.tsx)
- [src/components/installments/InstallmentPlanForm.tsx](../src/components/installments/InstallmentPlanForm.tsx)
- [src/components/installments/InstallmentTracker.tsx](../src/components/installments/InstallmentTracker.tsx)
- [src/components/installments/InstallmentsHomeCard.tsx](../src/components/installments/InstallmentsHomeCard.tsx)
- [src/components/installments/useInstallments.ts](../src/components/installments/useInstallments.ts)
- [src/components/layout/AppShell.tsx](../src/components/layout/AppShell.tsx)
- [src/components/layout/BottomNav.tsx](../src/components/layout/BottomNav.tsx)
- [src/components/layout/FABContext.tsx](../src/components/layout/FABContext.tsx)
- [src/components/layout/TopNav.tsx](../src/components/layout/TopNav.tsx)
- [src/components/layout/UserAvatar.tsx](../src/components/layout/UserAvatar.tsx)
- [src/components/layout/nav-items.ts](../src/components/layout/nav-items.ts)
- [src/components/ledger/DuesView.tsx](../src/components/ledger/DuesView.tsx)
- [src/components/ledger/ExpenseDetails.tsx](../src/components/ledger/ExpenseDetails.tsx)
- [src/components/ledger/ExpenseForm.tsx](../src/components/ledger/ExpenseForm.tsx)
- [src/components/ledger/ExpensesView.tsx](../src/components/ledger/ExpensesView.tsx)
- [src/components/ledger/GroupDetails.tsx](../src/components/ledger/GroupDetails.tsx)
- [src/components/ledger/GroupForm.tsx](../src/components/ledger/GroupForm.tsx)
- [src/components/ledger/LedgerAddHost.tsx](../src/components/ledger/LedgerAddHost.tsx)
- [src/components/ledger/LedgerNav.tsx](../src/components/ledger/LedgerNav.tsx)
- [src/components/ledger/LedgerProvider.tsx](../src/components/ledger/LedgerProvider.tsx)
- [src/components/ledger/ManualDueForm.tsx](../src/components/ledger/ManualDueForm.tsx)
- [src/components/ledger/MemberPaymentModal.tsx](../src/components/ledger/MemberPaymentModal.tsx)
- [src/components/ledger/ObligationParts.tsx](../src/components/ledger/ObligationParts.tsx)
- [src/components/ledger/OverviewView.tsx](../src/components/ledger/OverviewView.tsx)
- [src/components/ledger/PaymentModal.tsx](../src/components/ledger/PaymentModal.tsx)
- [src/components/ledger/PaymentsView.tsx](../src/components/ledger/PaymentsView.tsx)
- [src/components/ledger/PeopleView.tsx](../src/components/ledger/PeopleView.tsx)
- [src/components/ledger/PersonDetails.tsx](../src/components/ledger/PersonDetails.tsx)
- [src/components/ledger/PersonForm.tsx](../src/components/ledger/PersonForm.tsx)
- [src/components/ledger/PersonPicker.tsx](../src/components/ledger/PersonPicker.tsx)
- [src/components/ledger/RecurringView.tsx](../src/components/ledger/RecurringView.tsx)
- [src/components/ledger/ledgerUi.tsx](../src/components/ledger/ledgerUi.tsx)
- [src/components/offline/OfflineDataProvider.tsx](../src/components/offline/OfflineDataProvider.tsx)
- [src/components/offline/PendingChangesNotice.tsx](../src/components/offline/PendingChangesNotice.tsx)
- [src/components/offline/SyncReviewSheet.tsx](../src/components/offline/SyncReviewSheet.tsx)
- [src/components/perf/PerfOverlay.tsx](../src/components/perf/PerfOverlay.tsx)
- [src/components/profile/OfflineProfileSettingsForm.tsx](../src/components/profile/OfflineProfileSettingsForm.tsx)
- [src/components/profile/ProfileSettingsForm.tsx](../src/components/profile/ProfileSettingsForm.tsx)
- [src/components/profile/SettingsPageContent.tsx](../src/components/profile/SettingsPageContent.tsx)
- [src/components/pwa/AppLaunchScreen.tsx](../src/components/pwa/AppLaunchScreen.tsx)
- [src/components/pwa/ServiceWorkerRegistration.tsx](../src/components/pwa/ServiceWorkerRegistration.tsx)
- [src/components/pwa/launchSeen.ts](../src/components/pwa/launchSeen.ts)
- [src/components/reports/AccountReport.tsx](../src/components/reports/AccountReport.tsx)
- [src/components/reports/CategoryBreakdown.tsx](../src/components/reports/CategoryBreakdown.tsx)
- [src/components/reports/ExportReportButton.tsx](../src/components/reports/ExportReportButton.tsx)
- [src/components/reports/ExportReportModal.tsx](../src/components/reports/ExportReportModal.tsx)
- [src/components/reports/MonthlyComparison.tsx](../src/components/reports/MonthlyComparison.tsx)
- [src/components/reports/OfflineReportContent.tsx](../src/components/reports/OfflineReportContent.tsx)
- [src/components/reports/ReportFilters.tsx](../src/components/reports/ReportFilters.tsx)
- [src/components/reports/ReportOverview.tsx](../src/components/reports/ReportOverview.tsx)
- [src/components/reports/ReportsSkeleton.tsx](../src/components/reports/ReportsSkeleton.tsx)
- [src/components/subscriptions/SubscriptionCard.tsx](../src/components/subscriptions/SubscriptionCard.tsx)
- [src/components/subscriptions/SubscriptionHomeCard.tsx](../src/components/subscriptions/SubscriptionHomeCard.tsx)
- [src/components/subscriptions/SubscriptionIcon.tsx](../src/components/subscriptions/SubscriptionIcon.tsx)
- [src/components/subscriptions/SubscriptionModals.tsx](../src/components/subscriptions/SubscriptionModals.tsx)
- [src/components/subscriptions/SubscriptionTracker.tsx](../src/components/subscriptions/SubscriptionTracker.tsx)
- [src/components/subscriptions/useSubscriptions.ts](../src/components/subscriptions/useSubscriptions.ts)
- [src/components/theme/AccentPicker.tsx](../src/components/theme/AccentPicker.tsx)
- [src/components/theme/AppearanceMenu.tsx](../src/components/theme/AppearanceMenu.tsx)
- [src/components/theme/ThemeProvider.tsx](../src/components/theme/ThemeProvider.tsx)
- [src/components/theme/ThemeToggle.tsx](../src/components/theme/ThemeToggle.tsx)
- [src/components/theme/accent.ts](../src/components/theme/accent.ts)
- [src/components/theme/theme-script.ts](../src/components/theme/theme-script.ts)
- [src/components/transactions/QuickTransactionModal.tsx](../src/components/transactions/QuickTransactionModal.tsx)
- [src/components/transactions/TransactionHistory.tsx](../src/components/transactions/TransactionHistory.tsx)
- [src/components/ui/Alert.tsx](../src/components/ui/Alert.tsx)
- [src/components/ui/AuroraBackground.tsx](../src/components/ui/AuroraBackground.tsx)
- [src/components/ui/Button.tsx](../src/components/ui/Button.tsx)
- [src/components/ui/Card.tsx](../src/components/ui/Card.tsx)
- [src/components/ui/Checkbox.tsx](../src/components/ui/Checkbox.tsx)
- [src/components/ui/EmptyState.tsx](../src/components/ui/EmptyState.tsx)
- [src/components/ui/FloatingActionButton.tsx](../src/components/ui/FloatingActionButton.tsx)
- [src/components/ui/Input.tsx](../src/components/ui/Input.tsx)
- [src/components/ui/Modal.tsx](../src/components/ui/Modal.tsx)
- [src/components/ui/OtpInput.tsx](../src/components/ui/OtpInput.tsx)
- [src/components/ui/PasswordInput.tsx](../src/components/ui/PasswordInput.tsx)
- [src/components/ui/PasswordStrength.tsx](../src/components/ui/PasswordStrength.tsx)
- [src/components/ui/SectionRefreshIndicator.tsx](../src/components/ui/SectionRefreshIndicator.tsx)
- [src/components/ui/Select.tsx](../src/components/ui/Select.tsx)

## Domain, persistence, sync and export

- [src/lib/account-summary.test.ts](../src/lib/account-summary.test.ts)
- [src/lib/accountSummary.ts](../src/lib/accountSummary.ts) · `normalizeIncludeInSummary`, `changedIncludeInSummary`
- [src/lib/accounts.ts](../src/lib/accounts.ts) · `ACCOUNT_GROUPS`, `AccountGroup`, `DEFAULT_NEW_ACCOUNT_GROUP`, `LEGACY_ACCOUNT_GROUP`, `ACCOUNT_GROUP_LABELS`, `isAccountGroup`, `normalizeAccountGroup`
- [src/lib/bills.test.ts](../src/lib/bills.test.ts)
- [src/lib/bills.ts](../src/lib/bills.ts) · `BILL_CATEGORIES`, `BILL_ICON_OPTIONS`, `BILL_CYCLES`, `BILL_LIFECYCLES`, `BILL_AMOUNT_TYPES`, `DEFAULT_BILL_ICON`, `BillCategory`
- [src/lib/budget.ts](../src/lib/budget.ts) · `MAX_BUDGET_AMOUNT`, `BudgetLevel`, `BudgetStatus`, `BUDGET_MESSAGES`, `getBudgetStatus`, `formatPercent`, `validateBudgetAmount`
- [src/lib/categories.ts](../src/lib/categories.ts) · `CATEGORY_TYPES`, `CategoryType`, `CATEGORY_ICON_OPTIONS`, `CategoryIconName`, `CategoryRecord`, `isCategoryType`, `isCategoryIcon`
- [src/lib/cn.ts](../src/lib/cn.ts) · `cn`
- [src/lib/dailyBudget.test.ts](../src/lib/dailyBudget.test.ts)
- [src/lib/dailyBudget.ts](../src/lib/dailyBudget.ts) · `DAILY_BUDGET_TIME_ZONE`, `MAX_DAILY_BUDGET_AMOUNT`, `MAX_DAILY_EXPENSE_DESCRIPTION`, `DailyLimitRecord`, `DailyExpenseRecord`, `DailyBudgetDay`, `DailyBudgetMonthTotals`
- [src/lib/format.ts](../src/lib/format.ts) · `formatMoney`, `initialsOf`
- [src/lib/installments.test.ts](../src/lib/installments.test.ts)
- [src/lib/installments.ts](../src/lib/installments.ts) · `INSTALLMENT_PLAN_TYPES`, `INSTALLMENT_PROVIDER_SUGGESTIONS`, `INSTALLMENT_PRODUCT_CATEGORIES`, `INSTALLMENT_ICON_OPTIONS`, `INSTALLMENT_CYCLES`, `INSTALLMENT_LIFECYCLES`, `INSTALLMENT_PAYMENT_METHODS`
- [src/lib/ledger.test.ts](../src/lib/ledger.test.ts)
- [src/lib/ledger.ts](../src/lib/ledger.ts) · `LedgerFrequency`, `LedgerSource`, `LedgerEndReason`, `LedgerOrigin`, `LEDGER_ORIGINS`, `isLedgerOrigin`, `LedgerPersonRecord`
- [src/lib/ledgerRules.ts](../src/lib/ledgerRules.ts) · `validateLedgerChange`
- [src/lib/month.test.ts](../src/lib/month.test.ts)
- [src/lib/month.ts](../src/lib/month.ts) · `TIME_ZONE_COOKIE`, `DEFAULT_TIME_ZONE`, `TRANSACTION_CALENDAR_TIME_ZONE`, `timeZoneCookieScript`, `resolveTimeZone`, `MonthRange`, `getMonthRange`
- [src/lib/offline/account-groups.test.ts](../src/lib/offline/account-groups.test.ts)
- [src/lib/offline/activeOwner.ts](../src/lib/offline/activeOwner.ts) · `setActiveOwnerId`, `getActiveOwnerId`, `subscribeActiveOwner`, `subscribe`, `useActiveOwnerId`
- [src/lib/offline/bills.test.ts](../src/lib/offline/bills.test.ts)
- [src/lib/offline/bootstrap.ts](../src/lib/offline/bootstrap.ts) · `OFFLINE_DATA_STALE_EVENT`, `ACCOUNT_SNAPSHOT_COLUMNS`, `DAILY_LIMIT_SNAPSHOT_COLUMNS`, `DAILY_EXPENSE_SNAPSHOT_COLUMNS`, `SUBSCRIPTION_SNAPSHOT_COLUMNS`, `SUBSCRIPTION_PAYMENT_SNAPSHOT_COLUMNS`, `BILL_SNAPSHOT_COLUMNS`
- [src/lib/offline/daily-budget.test.ts](../src/lib/offline/daily-budget.test.ts)
- [src/lib/offline/db.ts](../src/lib/offline/db.ts) · `LocalProfile`, `LocalAccount`, `LocalCategory`, `LocalTransaction`, `LocalMonthlyBudget`, `LocalDailyBudgetLimit`, `LocalDailyBudgetExpense`
- [src/lib/offline/describeChange.ts](../src/lib/offline/describeChange.ts) · `amountText`, `dateText`, `describeChange`
- [src/lib/offline/events.ts](../src/lib/offline/events.ts) · `OUTBOX_CHANGED_EVENT`, `notifyOutboxChanged`
- [src/lib/offline/installments-replay.test.ts](../src/lib/offline/installments-replay.test.ts)
- [src/lib/offline/installments.test.ts](../src/lib/offline/installments.test.ts)
- [src/lib/offline/ledger.test.ts](../src/lib/offline/ledger.test.ts)
- [src/lib/offline/ledgerMutations.ts](../src/lib/offline/ledgerMutations.ts) · `requireLedger`, `transactionTables`, `applyChange`, `applyLedgerChangesLocally`, `generateRecurringDuesLocally`, `localSnapshotReady`, `mutateLedger`
- [src/lib/offline/ledgerOverlay.ts](../src/lib/offline/ledgerOverlay.ts) · `LedgerLocalRows`, `EMPTY_LEDGER_LOCAL_ROWS`, `LedgerOverlayEntry`, `overlayLedger`
- [src/lib/offline/ledgerQueue.ts](../src/lib/offline/ledgerQueue.ts) · `referencedIds`, `ownIds`, `ledgerDependsOn`
- [src/lib/offline/ledgerTables.ts](../src/lib/offline/ledgerTables.ts) · `ledgerTableList`, `ledgerTableFor`, `readLedgerRows`, `replaceLedgerRows`
- [src/lib/offline/mutations.ts](../src/lib/offline/mutations.ts) · `LocalMutationError`, `MutationOutcome`, `newId`, `countUnsyncedChanges`, `shouldWriteLocally`, `runMutation`, `requireLocalSnapshot`
- [src/lib/offline/offline-regressions.test.ts](../src/lib/offline/offline-regressions.test.ts)
- [src/lib/offline/privacy.ts](../src/lib/offline/privacy.ts) · `deletePrivateCacheDirectly`, `clearPrivateRouteCache`, `removeLocalOwnerData`
- [src/lib/offline/queuePolicy.ts](../src/lib/offline/queuePolicy.ts) · `QueuePolicyEntry`, `canCoalesce`, `references`, `dependsOn`, `selectRunnableEntries`
- [src/lib/offline/refreshFeedback.ts](../src/lib/offline/refreshFeedback.ts) · `RefreshScope`, `notify`, `beginRefreshFeedback`, `finishRefreshFeedback`, `subscribe`, `getSnapshot`, `getServerSnapshot`
- [src/lib/offline/signOutCoordinator.ts](../src/lib/offline/signOutCoordinator.ts) · `SignOutSteps`, `coordinateSignOut`, `shouldIsolateOwner`
- [src/lib/offline/snapshotOverlay.ts](../src/lib/offline/snapshotOverlay.ts) · `LocalSnapshotRows`, `INSTALLMENT_PAYMENT_LOCAL_KEYS`, `installmentPaymentRow`, `byId`, `overlayOutbox`
- [src/lib/offline/subscriptions.test.ts](../src/lib/offline/subscriptions.test.ts)
- [src/lib/offline/sync.ts](../src/lib/offline/sync.ts) · `SyncPhase`, `SyncState`, `setState`, `getSyncState`, `useSyncState`, `backoffMs`, `requestSync`
- [src/lib/offline/useOfflineRefresh.ts](../src/lib/offline/useOfflineRefresh.ts) · `notifyStaleRefreshers`, `subscribeToStaleData`, `refresh`, `useOfflineRefresh`
- [src/lib/offline/useOnlineStatus.ts](../src/lib/offline/useOnlineStatus.ts) · `subscribe`, `getSnapshot`, `useOnlineStatus`
- [src/lib/offline/warmRoutes.test.ts](../src/lib/offline/warmRoutes.test.ts)
- [src/lib/offline/warmRoutes.ts](../src/lib/offline/warmRoutes.ts) · `FIXED_OFFLINE_ROUTES`, `LEDGER_ENTRY_ROUTE`, `LEDGER_ROUTES`, `RouteWarmerEnv`, `createOnDemandRouteWarmer`, `warmLedgerRoutes`
- [src/lib/perf.ts](../src/lib/perf.ts) · `PerfEntry`, `isPerfEnabled`, `persist`, `emit`, `save`, `afterPaint`, `getApproximateCount`
- [src/lib/reportExport/build.ts](../src/lib/reportExport/build.ts) · `TRANSFERS_NOTE`, `compareTransactions`, `AccountSelection`, `selectAccounts`, `rankCategories`, `buildExportReport`
- [src/lib/reportExport/csv.ts](../src/lib/reportExport/csv.ts) · `CSV_HEADERS`, `escapeCsvCell`, `buildCsv`, `csvBlob`
- [src/lib/reportExport/download.test.ts](../src/lib/reportExport/download.test.ts)
- [src/lib/reportExport/download.ts](../src/lib/reportExport/download.ts) · `downloadBlob`, `isAppleMobile`, `toFile`, `canShareFile`, `shouldUseShareSheet`, `shareBlob`
- [src/lib/reportExport/format.ts](../src/lib/reportExport/format.ts) · `formatAmount`, `formatMoneyText`, `formatSignedMoneyText`, `formatDisplayDate`, `formatGeneratedAt`, `typeLabel`, `neutralizeFormula`
- [src/lib/reportExport/model.ts](../src/lib/reportExport/model.ts) · `ExportFormat`, `AccountMode`, `ExportTxType`, `DataSourceKind`, `ExportAccount`, `ExportCategory`, `ExportTransaction`
- [src/lib/reportExport/normalize.ts](../src/lib/reportExport/normalize.ts) · `AccountLike`, `CategoryLike`, `TransactionLike`, `toExportAccount`, `toExportCategory`, `toExportTransaction`, `partitionByPeriod`
- [src/lib/reportExport/pdf.ts](../src/lib/reportExport/pdf.ts) · `pdfText`, `ensureSpace`, `heading`, `paragraph`, `table`, `cover`, `overview`
- [src/lib/reportExport/period.ts](../src/lib/reportExport/period.ts) · `ExportPeriod`, `ExportPeriodKind`, `EXPORT_PERIOD_OPTIONS`, `ResolvedPeriod`, `PeriodResult`, `MIN_EXPORT_YEAR`, `MAX_EXPORT_YEAR`
- [src/lib/reportExport/reportExport.test.ts](../src/lib/reportExport/reportExport.test.ts)
- [src/lib/reportExport/runExport.ts](../src/lib/reportExport/runExport.ts) · `OfflineExportUnavailableError`, `ExportLibraryUnavailableError`, `resolveDataSource`, `RunExportOptions`, `ExportResult`, `loadDataset`, `importExporter`
- [src/lib/reportExport/sources/offline.ts](../src/lib/reportExport/sources/offline.ts) · `OfflineCacheInput`, `OfflineCacheAssessment`, `assessOfflineCache`, `OfflineRows`, `OfflineLoadResult`, `datasetFromOfflineRows`, `readOfflineRows`
- [src/lib/reportExport/sources/online.ts](../src/lib/reportExport/sources/online.ts) · `ONLINE_PAGE_SIZE`, `ProgressFn`, `ExportAuthError`, `fetchAll`, `fetchAccounts`, `fetchPriorTotals`, `loadOnlineDataset`
- [src/lib/reportExport/xlsx.ts](../src/lib/reportExport/xlsx.ts) · `createSheetNamer`, `excelDate`, `styleHeader`, `addTitle`, `periodText`, `sourceText`, `addSectionTitle`
- [src/lib/reports.ts](../src/lib/reports.ts) · `REPORT_PRESETS`, `ReportPreset`, `MAX_CUSTOM_RANGE_DAYS`, `ReportRange`, `isIsoDate`, `todayIn`, `formatDay`
- [src/lib/server/fakeInstallmentsDb.ts](../src/lib/server/fakeInstallmentsDb.ts)
- [src/lib/server/fakeLedgerDb.ts](../src/lib/server/fakeLedgerDb.ts)
- [src/lib/server/installments-sync.test.ts](../src/lib/server/installments-sync.test.ts)
- [src/lib/server/ledger-sync.test.ts](../src/lib/server/ledger-sync.test.ts)
- [src/lib/server/ledgerSyncApply.ts](../src/lib/server/ledgerSyncApply.ts) · `LedgerApplyHelpers`, `pickFields`, `clampIso`, `sameColumns`, `normalizedOrNull`, `applyLedgerOperation`, `applyRowEntity`
- [src/lib/server/syncApply.ts](../src/lib/server/syncApply.ts) · `runSyncBatch`, `isOperationShape`, `ms`, `resolveEditedAt`, `lastWriteWins`, `pick`, `fromDbError`
- [src/lib/server/validation.ts](../src/lib/server/validation.ts) · `validateTransactionInput`, `isInstallmentManagedTransaction`, `countCategoryUsage`
- [src/lib/subscriptions.test.ts](../src/lib/subscriptions.test.ts)
- [src/lib/subscriptions.ts](../src/lib/subscriptions.ts) · `subscriptionStatus`, `daysRemaining`, `cycleProgress`, `monthlyEquivalent`, `validateSubscriptionInput`, `sameMoney`, `formatSubscriptionDate`
- [src/lib/supabase/bills.ts](../src/lib/supabase/bills.ts) · `BILL_SELECT`, `BILL_PAYMENT_SELECT`, `BillsServerData`, `getBillsServerData`
- [src/lib/supabase/budget.ts](../src/lib/supabase/budget.ts) · `MonthlyBudgetOverview`, `getMonthlyBudgetOverview`
- [src/lib/supabase/client.ts](../src/lib/supabase/client.ts) · `createClient`
- [src/lib/supabase/dailyBudget.ts](../src/lib/supabase/dailyBudget.ts) · `DailyBudgetServerData`, `getDailyBudgetServerData`
- [src/lib/supabase/installments.ts](../src/lib/supabase/installments.ts) · `INSTALLMENT_PLAN_COLUMNS`, `INSTALLMENT_PAYMENT_COLUMNS`, `InstallmentAccountOption`, `InstallmentTransactionOption`, `InstallmentsServerData`, `getInstallmentsServerData`, `getManagedTransactionsForAccount`
- [src/lib/supabase/ledger.test.ts](../src/lib/supabase/ledger.test.ts)
- [src/lib/supabase/ledger.ts](../src/lib/supabase/ledger.ts) · `LedgerServerData`, `getLedgerServerData`
- [src/lib/supabase/profile.ts](../src/lib/supabase/profile.ts) · `SupportedCurrency`, `Profile`, `AuthenticatedUser`, `getAuthenticatedUserProfile`
- [src/lib/supabase/proxy.ts](../src/lib/supabase/proxy.ts) · `updateSession`
- [src/lib/supabase/reports.ts](../src/lib/supabase/reports.ts) · `ReportSource`, `rollupPage`, `fallbackRollup`, `getReportSource`
- [src/lib/supabase/server.ts](../src/lib/supabase/server.ts) · `createClient`
- [src/lib/supabase/subscriptions.ts](../src/lib/supabase/subscriptions.ts) · `SubscriptionsServerData`, `getSubscriptionsServerData`
- [src/lib/sync/types.ts](../src/lib/sync/types.ts) · `SyncEntity`, `SyncOp`, `TransactionDateIntent`, `SyncReviewReason`, `SyncOperation`, `SyncResultStatus`, `SyncConflict`
- [src/lib/transactionCardOrder.test.ts](../src/lib/transactionCardOrder.test.ts)
- [src/lib/transactionCardOrder.ts](../src/lib/transactionCardOrder.ts) · `TRANSACTION_CARD_ORDER_STORAGE_KEY_V1`, `notifyCardOrderChange`, `subscribeToCardOrder`, `getCardOrderStorageKey`, `loadCardOrder`, `saveCardOrder`, `clearCardOrder`
- [src/lib/transactions.test.ts](../src/lib/transactions.test.ts)
- [src/lib/transactions.ts](../src/lib/transactions.ts) · `TransactionType`, `TransactionAccountOption`, `TransactionCategoryOption`, `TransactionRecord`, `TransactionFormOptions`, `TRANSACTION_DATE_TIME_ZONE`, `validDateOnly`
- [src/lib/useIndiaToday.ts](../src/lib/useIndiaToday.ts) · `getSnapshot`, `notify`, `clearMidnightTimer`, `scheduleMidnight`, `handleVisibilityChange`, `subscribe`, `useIndiaToday`
- [src/lib/validation/rules.ts](../src/lib/validation/rules.ts) · `TransactionFields`, `isValidDate`, `isValidTime`, `transactionFieldsError`, `CategoryFields`, `validateCategoryFields`, `accountFieldsError`
- [src/proxy.ts](../src/proxy.ts)

## Database definitions

- [supabase/.temp/cli-latest](../supabase/.temp/cli-latest)
- [supabase/migrations/20261105034309_account_trash.sql](../supabase/migrations/20261105034309_account_trash.sql)
- [supabase/migrations/20261105045051_categories_feature.sql](../supabase/migrations/20261105045051_categories_feature.sql)
- [supabase/migrations/20261105053208_transaction_time.sql](../supabase/migrations/20261105053208_transaction_time.sql)
- [supabase/migrations/20261105100000_monthly_budget.sql](../supabase/migrations/20261105100000_monthly_budget.sql)
- [supabase/migrations/20261105120000_reports_rollup.sql](../supabase/migrations/20261105120000_reports_rollup.sql)
- [supabase/migrations/20261106084513_transaction_date_india_calendar.sql](../supabase/migrations/20261106084513_transaction_date_india_calendar.sql)
- [supabase/migrations/20261106134557_account_summary_inclusion.sql](../supabase/migrations/20261106134557_account_summary_inclusion.sql)
- [supabase/migrations/20261106180000_daily_budget.sql](../supabase/migrations/20261106180000_daily_budget.sql)
- [supabase/migrations/20261108090000_subscriptions_tracker.sql](../supabase/migrations/20261108090000_subscriptions_tracker.sql)
- [supabase/migrations/20261108090001_add_subscription_icon.sql](../supabase/migrations/20261108090001_add_subscription_icon.sql)
- [supabase/migrations/20261108090002_bills_tracker.sql](../supabase/migrations/20261108090002_bills_tracker.sql)
- [supabase/migrations/20261108120000_installments_tracker.sql](../supabase/migrations/20261108120000_installments_tracker.sql)
- [supabase/migrations/20261112090000_personal_ledger.sql](../supabase/migrations/20261112090000_personal_ledger.sql)
- [supabase/migrations/20261112140000_ledger_currency_lock_and_due_delete.sql](../supabase/migrations/20261112140000_ledger_currency_lock_and_due_delete.sql)
- [supabase/migrations/20261112180000_ledger_due_origin.sql](../supabase/migrations/20261112180000_ledger_due_origin.sql)
- [supabase/migrations/20261113090000_ledger_delete_group.sql](../supabase/migrations/20261113090000_ledger_delete_group.sql)
- [supabase/migrations/20261114120000_account_archive.sql](../supabase/migrations/20261114120000_account_archive.sql)
- [supabase/migrations/20261114130000_account_archive_row_lock.sql](../supabase/migrations/20261114130000_account_archive_row_lock.sql)

## Configuration, design and public assets

- [.claude/launch.json](../.claude/launch.json)
- [.gitignore](../.gitignore)
- [AGENTS.md](../AGENTS.md)
- [DESIGN.md](../DESIGN.md)
- [README.md](../README.md)
- [eslint.config.mjs](../eslint.config.mjs)
- [next.config.ts](../next.config.ts)
- [package-lock.json](../package-lock.json)
- [package.json](../package.json)
- [public/assets/account-tracker-mark-256.webp](../public/assets/account-tracker-mark-256.webp)
- [public/assets/account-tracker-mark.png](../public/assets/account-tracker-mark.png)
- [public/file.svg](../public/file.svg)
- [public/globe.svg](../public/globe.svg)
- [public/icons/apple-touch-icon.png](../public/icons/apple-touch-icon.png)
- [public/icons/icon-192.png](../public/icons/icon-192.png)
- [public/icons/icon-512.png](../public/icons/icon-512.png)
- [public/icons/icon-maskable-512.png](../public/icons/icon-maskable-512.png)
- [public/next.svg](../public/next.svg)
- [public/sw.js](../public/sw.js)
- [public/vercel.svg](../public/vercel.svg)
- [public/window.svg](../public/window.svg)
- [tsconfig.json](../tsconfig.json)
- [vitest.config.ts](../vitest.config.ts)

## Supabase call sites

The source expression is the counting unit. Angle-bracket targets are parameters resolved by their callers. SQL-side operations are in the checked-in migration sources.

| Source line | Operation | Target | Query chain |
|---|---|---|---|
| [src/app/(protected)/accounts/[id]/page.tsx:43](../src/app/%28protected%29/accounts/%5Bid%5D/page.tsx#L43) | select | `accounts` | select,eq,eq,is,maybeSingle |
| [src/app/(protected)/accounts/[id]/page.tsx:53](../src/app/%28protected%29/accounts/%5Bid%5D/page.tsx#L53) | select | `accounts` | select,eq,eq,maybeSingle |
| [src/app/(protected)/accounts/[id]/page.tsx:67](../src/app/%28protected%29/accounts/%5Bid%5D/page.tsx#L67) | select | `transactions` | select,eq,eq,order,order,order |
| [src/app/(protected)/accounts/[id]/page.tsx:82](../src/app/%28protected%29/accounts/%5Bid%5D/page.tsx#L82) | select | `transactions` | select,eq,eq,order,order |
| [src/app/(protected)/accounts/[id]/page.tsx:103](../src/app/%28protected%29/accounts/%5Bid%5D/page.tsx#L103) | select | `categories` | select,or,order,order |
| [src/app/(protected)/accounts/archived/page.tsx:28](../src/app/%28protected%29/accounts/archived/page.tsx#L28) | select | `accounts` | select,eq,is,not,order |
| [src/app/(protected)/accounts/archived/page.tsx:45](../src/app/%28protected%29/accounts/archived/page.tsx#L45) | select | `transactions` | select,eq,in |
| [src/app/(protected)/home/page.tsx:41](../src/app/%28protected%29/home/page.tsx#L41) | select | `accounts` | select,eq,order |
| [src/app/(protected)/home/page.tsx:46](../src/app/%28protected%29/home/page.tsx#L46) | select | `transactions` | select,eq,order,order |
| [src/app/(protected)/home/page.tsx:70](../src/app/%28protected%29/home/page.tsx#L70) | select | `accounts` | select,eq,order |
| [src/app/(protected)/home/page.tsx:86](../src/app/%28protected%29/home/page.tsx#L86) | select | `accounts` | select,eq,order |
| [src/app/(protected)/transactions/page.tsx:23](../src/app/%28protected%29/transactions/page.tsx#L23) | select | `accounts` | select,eq,is,order |
| [src/app/(protected)/transactions/page.tsx:37](../src/app/%28protected%29/transactions/page.tsx#L37) | select | `accounts` | select,eq,is,order |
| [src/app/(protected)/transactions/page.tsx:51](../src/app/%28protected%29/transactions/page.tsx#L51) | select | `accounts` | select,eq,order |
| [src/app/(protected)/transactions/page.tsx:72](../src/app/%28protected%29/transactions/page.tsx#L72) | select | `accounts` | select,eq,is,not |
| [src/app/(protected)/transactions/page.tsx:85](../src/app/%28protected%29/transactions/page.tsx#L85) | select | `transactions` | select,eq,in |
| [src/app/(protected)/trash/page.tsx:29](../src/app/%28protected%29/trash/page.tsx#L29) | select | `accounts` | select,eq,not,order |
| [src/app/actions/accounts.ts:102](../src/app/actions/accounts.ts#L102) | insert | `accounts` | insert,select,single |
| [src/app/actions/accounts.ts:158](../src/app/actions/accounts.ts#L158) | update | `accounts` | update,eq,eq,is,select,maybeSingle |
| [src/app/actions/accounts.ts:204](../src/app/actions/accounts.ts#L204) | update | `accounts` | update,eq,eq,is,select,maybeSingle |
| [src/app/actions/accounts.ts:240](../src/app/actions/accounts.ts#L240) | update | `accounts` | update,eq,eq,gt,select,maybeSingle |
| [src/app/actions/accounts.ts:283](../src/app/actions/accounts.ts#L283) | update | `accounts` | update,eq,eq,is,select,maybeSingle |
| [src/app/actions/budget.ts:27](../src/app/actions/budget.ts#L27) | upsert | `monthly_budgets` | upsert,select,single |
| [src/app/actions/budget.ts:56](../src/app/actions/budget.ts#L56) | delete | `monthly_budgets` | delete,eq |
| [src/app/actions/categories.ts:56](../src/app/actions/categories.ts#L56) | insert | `categories` | insert |
| [src/app/actions/categories.ts:91](../src/app/actions/categories.ts#L91) | update | `categories` | update,eq,eq,eq,select,maybeSingle |
| [src/app/actions/categories.ts:130](../src/app/actions/categories.ts#L130) | select | `categories` | select,eq,eq,eq,maybeSingle |
| [src/app/actions/categories.ts:154](../src/app/actions/categories.ts#L154) | delete | `categories` | delete,eq,eq,eq,select,maybeSingle |
| [src/app/actions/profile.ts:66](../src/app/actions/profile.ts#L66) | update | `profiles` | update,eq,select,maybeSingle |
| [src/app/actions/transactions.ts:63](../src/app/actions/transactions.ts#L63) | select | `accounts` | select,eq,is,order |
| [src/app/actions/transactions.ts:69](../src/app/actions/transactions.ts#L69) | select | `categories` | select,or,order,order |
| [src/app/actions/transactions.ts:112](../src/app/actions/transactions.ts#L112) | insert | `transactions` | insert |
| [src/app/actions/transactions.ts:147](../src/app/actions/transactions.ts#L147) | select | `transactions` | select,eq,eq,maybeSingle |
| [src/app/actions/transactions.ts:178](../src/app/actions/transactions.ts#L178) | update | `transactions` | update,eq,eq,select,maybeSingle |
| [src/app/actions/transactions.ts:203](../src/app/actions/transactions.ts#L203) | select | `transactions` | select,eq,eq,maybeSingle |
| [src/app/actions/transactions.ts:218](../src/app/actions/transactions.ts#L218) | delete | `transactions` | delete,eq,eq,select,maybeSingle |
| [src/components/reports/ExportReportModal.tsx:132](../src/components/reports/ExportReportModal.tsx#L132) | select | `accounts` | select,eq,order |
| [src/lib/offline/bootstrap.ts:217](../src/lib/offline/bootstrap.ts#L217) | select | `profiles` | select,eq,maybeSingle |
| [src/lib/offline/bootstrap.ts:225](../src/lib/offline/bootstrap.ts#L225) | select | `accounts` | select,eq,order,range |
| [src/lib/offline/bootstrap.ts:234](../src/lib/offline/bootstrap.ts#L234) | select | `accounts` | select,eq,order,range |
| [src/lib/offline/bootstrap.ts:245](../src/lib/offline/bootstrap.ts#L245) | select | `accounts` | select,eq,order,range |
| [src/lib/offline/bootstrap.ts:269](../src/lib/offline/bootstrap.ts#L269) | select | `categories` | select,or,order,range |
| [src/lib/offline/bootstrap.ts:279](../src/lib/offline/bootstrap.ts#L279) | select | `transactions` | select,eq,order,range |
| [src/lib/offline/bootstrap.ts:290](../src/lib/offline/bootstrap.ts#L290) | select | `monthly_budgets` | select,eq,order,range |
| [src/lib/offline/bootstrap.ts:318](../src/lib/offline/bootstrap.ts#L318) | select | `daily_budget_limits` | select,eq,order,range |
| [src/lib/offline/bootstrap.ts:326](../src/lib/offline/bootstrap.ts#L326) | select | `daily_budget_expenses` | select,eq,order,range |
| [src/lib/offline/bootstrap.ts:353](../src/lib/offline/bootstrap.ts#L353) | select | `subscriptions` | select,eq,order,range |
| [src/lib/offline/bootstrap.ts:361](../src/lib/offline/bootstrap.ts#L361) | select | `subscription_payments` | select,eq,order,range |
| [src/lib/offline/bootstrap.ts:384](../src/lib/offline/bootstrap.ts#L384) | select | `bills` | select,eq,order,range |
| [src/lib/offline/bootstrap.ts:387](../src/lib/offline/bootstrap.ts#L387) | select | `bill_payments` | select,eq,order,range |
| [src/lib/offline/bootstrap.ts:405](../src/lib/offline/bootstrap.ts#L405) | select | `installment_plans` | select,eq,order,range |
| [src/lib/offline/bootstrap.ts:408](../src/lib/offline/bootstrap.ts#L408) | select | `installment_payments` | select,eq,order,range |
| [src/lib/offline/bootstrap.ts:428](../src/lib/offline/bootstrap.ts#L428) | select | `<name>` | select,eq,order,range |
| [src/lib/offline/bootstrap.ts:480](../src/lib/offline/bootstrap.ts#L480) | select | `transactions` | select,eq,order,range |
| [src/lib/reportExport/sources/online.ts:78](../src/lib/reportExport/sources/online.ts#L78) | select | `accounts` | select,eq,order,range |
| [src/lib/reportExport/sources/online.ts:104](../src/lib/reportExport/sources/online.ts#L104) | RPC | `get_report_rollup` | order,order,order,order,range |
| [src/lib/reportExport/sources/online.ts:124](../src/lib/reportExport/sources/online.ts#L124) | select | `transactions` | select,eq,lt,order,range |
| [src/lib/reportExport/sources/online.ts:157](../src/lib/reportExport/sources/online.ts#L157) | select | `categories` | select,or,order,range |
| [src/lib/reportExport/sources/online.ts:175](../src/lib/reportExport/sources/online.ts#L175) | select | `transactions` | select,eq |
| [src/lib/server/ledgerSyncApply.ts:190](../src/lib/server/ledgerSyncApply.ts#L190) | insert | `<config.table>` | insert |
| [src/lib/server/ledgerSyncApply.ts:215](../src/lib/server/ledgerSyncApply.ts#L215) | update | `<config.table>` | update,eq,eq,select,maybeSingle |
| [src/lib/server/ledgerSyncApply.ts:235](../src/lib/server/ledgerSyncApply.ts#L235) | RPC | `ledger_delete_group` | RPC |
| [src/lib/server/ledgerSyncApply.ts:239](../src/lib/server/ledgerSyncApply.ts#L239) | delete | `<config.table>` | delete,eq,eq,select,maybeSingle |
| [src/lib/server/ledgerSyncApply.ts:260](../src/lib/server/ledgerSyncApply.ts#L260) | RPC | `ledger_delete_obligation` | RPC |
| [src/lib/server/ledgerSyncApply.ts:286](../src/lib/server/ledgerSyncApply.ts#L286) | RPC | `ledger_save_obligation` | RPC |
| [src/lib/server/ledgerSyncApply.ts:323](../src/lib/server/ledgerSyncApply.ts#L323) | RPC | `ledger_delete_expense` | RPC |
| [src/lib/server/ledgerSyncApply.ts:341](../src/lib/server/ledgerSyncApply.ts#L341) | RPC | `ledger_save_expense` | RPC |
| [src/lib/server/ledgerSyncApply.ts:392](../src/lib/server/ledgerSyncApply.ts#L392) | RPC | `ledger_save_payment` | RPC |
| [src/lib/server/syncApply.ts:317](../src/lib/server/syncApply.ts#L317) | select | `<table>` | select,eq,eq,maybeSingle |
| [src/lib/server/syncApply.ts:341](../src/lib/server/syncApply.ts#L341) | insert | `transactions` | insert |
| [src/lib/server/syncApply.ts:378](../src/lib/server/syncApply.ts#L378) | update | `transactions` | update,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:396](../src/lib/server/syncApply.ts#L396) | delete | `transactions` | delete,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:426](../src/lib/server/syncApply.ts#L426) | insert | `accounts` | insert |
| [src/lib/server/syncApply.ts:528](../src/lib/server/syncApply.ts#L528) | update | `accounts` | update,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:549](../src/lib/server/syncApply.ts#L549) | select | `categories` | select,eq,eq,eq,maybeSingle |
| [src/lib/server/syncApply.ts:567](../src/lib/server/syncApply.ts#L567) | insert | `categories` | insert |
| [src/lib/server/syncApply.ts:577](../src/lib/server/syncApply.ts#L577) | select | `categories` | select,eq,eq,maybeSingle |
| [src/lib/server/syncApply.ts:591](../src/lib/server/syncApply.ts#L591) | update | `categories` | update,eq,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:609](../src/lib/server/syncApply.ts#L609) | delete | `categories` | delete,eq,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:624](../src/lib/server/syncApply.ts#L624) | select | `monthly_budgets` | select,eq,maybeSingle |
| [src/lib/server/syncApply.ts:632](../src/lib/server/syncApply.ts#L632) | delete | `monthly_budgets` | delete,eq |
| [src/lib/server/syncApply.ts:648](../src/lib/server/syncApply.ts#L648) | upsert | `monthly_budgets` | upsert,select,single |
| [src/lib/server/syncApply.ts:708](../src/lib/server/syncApply.ts#L708) | insert | `daily_budget_expenses` | insert |
| [src/lib/server/syncApply.ts:730](../src/lib/server/syncApply.ts#L730) | update | `daily_budget_expenses` | update,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:746](../src/lib/server/syncApply.ts#L746) | delete | `daily_budget_expenses` | delete,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:766](../src/lib/server/syncApply.ts#L766) | select | `daily_budget_limits` | select,eq,eq,maybeSingle |
| [src/lib/server/syncApply.ts:779](../src/lib/server/syncApply.ts#L779) | delete | `daily_budget_limits` | delete,eq,eq |
| [src/lib/server/syncApply.ts:800](../src/lib/server/syncApply.ts#L800) | upsert | `daily_budget_limits` | upsert,select,single |
| [src/lib/server/syncApply.ts:879](../src/lib/server/syncApply.ts#L879) | insert | `subscriptions` | insert |
| [src/lib/server/syncApply.ts:901](../src/lib/server/syncApply.ts#L901) | update | `subscriptions` | update,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:911](../src/lib/server/syncApply.ts#L911) | delete | `subscriptions` | delete,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:945](../src/lib/server/syncApply.ts#L945) | delete | `subscription_payments` | delete,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:950](../src/lib/server/syncApply.ts#L950) | update | `subscriptions` | update,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:965](../src/lib/server/syncApply.ts#L965) | insert | `subscription_payments` | insert |
| [src/lib/server/syncApply.ts:979](../src/lib/server/syncApply.ts#L979) | update | `subscriptions` | update,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:1041](../src/lib/server/syncApply.ts#L1041) | insert | `bills` | insert |
| [src/lib/server/syncApply.ts:1060](../src/lib/server/syncApply.ts#L1060) | update | `bills` | update,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:1068](../src/lib/server/syncApply.ts#L1068) | delete | `bills` | delete,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:1087](../src/lib/server/syncApply.ts#L1087) | update | `bill_payments` | update,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:1105](../src/lib/server/syncApply.ts#L1105) | update | `bills` | update,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:1114](../src/lib/server/syncApply.ts#L1114) | delete | `bill_payments` | delete,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:1119](../src/lib/server/syncApply.ts#L1119) | update | `bills` | update,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:1130](../src/lib/server/syncApply.ts#L1130) | update | `bills` | update,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:1144](../src/lib/server/syncApply.ts#L1144) | select | `bill_payments` | select,eq,eq,eq,maybeSingle |
| [src/lib/server/syncApply.ts:1148](../src/lib/server/syncApply.ts#L1148) | insert | `bill_payments` | insert |
| [src/lib/server/syncApply.ts:1156](../src/lib/server/syncApply.ts#L1156) | update | `bills` | update,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:1251](../src/lib/server/syncApply.ts#L1251) | select | `installment_payments` | select,eq,eq |
| [src/lib/server/syncApply.ts:1272](../src/lib/server/syncApply.ts#L1272) | insert | `installment_plans` | insert |
| [src/lib/server/syncApply.ts:1306](../src/lib/server/syncApply.ts#L1306) | update | `installment_plans` | update,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:1322](../src/lib/server/syncApply.ts#L1322) | delete | `installment_plans` | delete,eq,eq,select,maybeSingle |
| [src/lib/server/syncApply.ts:1362](../src/lib/server/syncApply.ts#L1362) | select | `categories` | select,eq,eq,ilike |
| [src/lib/server/syncApply.ts:1389](../src/lib/server/syncApply.ts#L1389) | RPC | `delete_installment_payment` | RPC |
| [src/lib/server/syncApply.ts:1497](../src/lib/server/syncApply.ts#L1497) | RPC | `save_installment_payment` | RPC |
| [src/lib/server/validation.ts:25](../src/lib/server/validation.ts#L25) | select | `accounts` | select,eq,eq,is,maybeSingle |
| [src/lib/server/validation.ts:32](../src/lib/server/validation.ts#L32) | select | `categories` | select,eq,eq,or,maybeSingle |
| [src/lib/server/validation.ts:65](../src/lib/server/validation.ts#L65) | select | `installment_payments` | select,eq,eq,eq,maybeSingle |
| [src/lib/server/validation.ts:82](../src/lib/server/validation.ts#L82) | select | `transactions` | select,eq,eq |
| [src/lib/supabase/bills.ts:17](../src/lib/supabase/bills.ts#L17) | select | `bills` | select,eq,order |
| [src/lib/supabase/bills.ts:25](../src/lib/supabase/bills.ts#L25) | select | `bill_payments` | select,eq,order,range |
| [src/lib/supabase/budget.ts:31](../src/lib/supabase/budget.ts#L31) | select | `monthly_budgets` | select,eq,maybeSingle |
| [src/lib/supabase/budget.ts:32](../src/lib/supabase/budget.ts#L32) | RPC | `get_monthly_expense_summary` | maybeSingle |
| [src/lib/supabase/dailyBudget.ts:26](../src/lib/supabase/dailyBudget.ts#L26) | select | `daily_budget_limits` | select,eq,order |
| [src/lib/supabase/dailyBudget.ts:38](../src/lib/supabase/dailyBudget.ts#L38) | select | `daily_budget_expenses` | select,eq |
| [src/lib/supabase/installments.ts:49](../src/lib/supabase/installments.ts#L49) | select | `installment_plans` | select,eq,order |
| [src/lib/supabase/installments.ts:58](../src/lib/supabase/installments.ts#L58) | select | `installment_payments` | select,eq,order,range |
| [src/lib/supabase/installments.ts:77](../src/lib/supabase/installments.ts#L77) | select | `accounts` | select,eq,order |
| [src/lib/supabase/installments.ts:78](../src/lib/supabase/installments.ts#L78) | select | `transactions` | select,eq,eq,order,limit |
| [src/lib/supabase/installments.ts:86](../src/lib/supabase/installments.ts#L86) | select | `transactions` | select,eq,in |
| [src/lib/supabase/installments.ts:88](../src/lib/supabase/installments.ts#L88) | select | `categories` | select,eq,eq,ilike |
| [src/lib/supabase/installments.ts:123](../src/lib/supabase/installments.ts#L123) | select | `installment_payments` | select,eq,eq,eq |
| [src/lib/supabase/installments.ts:136](../src/lib/supabase/installments.ts#L136) | select | `installment_plans` | select,eq,in |
| [src/lib/supabase/ledger.ts:42](../src/lib/supabase/ledger.ts#L42) | select | `<name>` | select,eq,order,range |
| [src/lib/supabase/profile.ts:47](../src/lib/supabase/profile.ts#L47) | select | `profiles` | select,eq,maybeSingle |
| [src/lib/supabase/reports.ts:36](../src/lib/supabase/reports.ts#L36) | RPC | `get_report_rollup` | order,order,order,order,range |
| [src/lib/supabase/reports.ts:60](../src/lib/supabase/reports.ts#L60) | select | `transactions` | select,eq,gte,lt,order,range |
| [src/lib/supabase/reports.ts:107](../src/lib/supabase/reports.ts#L107) | select | `accounts` | select,eq |
| [src/lib/supabase/reports.ts:111](../src/lib/supabase/reports.ts#L111) | select | `categories` | select,or |
| [src/lib/supabase/reports.ts:127](../src/lib/supabase/reports.ts#L127) | select | `accounts` | select,eq |
| [src/lib/supabase/reports.ts:135](../src/lib/supabase/reports.ts#L135) | select | `accounts` | select,eq |
| [src/lib/supabase/subscriptions.ts:18](../src/lib/supabase/subscriptions.ts#L18) | select | `subscriptions` | select,eq,order |
| [src/lib/supabase/subscriptions.ts:33](../src/lib/supabase/subscriptions.ts#L33) | select | `subscription_payments` | select,eq,order,range |
