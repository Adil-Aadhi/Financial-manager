# Screen and navigation inventory

The 23 page routes include one root redirect and 22 screen-bearing destinations. The generated manifest is a separate metadata URL. Account detail is a parameterized template. Sheet, menu, auth step and filter states below are part of the screens and are excluded from the destination count. Files link to the route entry.

| URL | Entry | Screen interactions | Proposed iOS destination |
|---|---|---|---|
| `/` | [page.tsx](../src/app/page.tsx) | RootPage redirects to Home | Launch and universal-link fallback |
| `/login` | [login/page.tsx](../src/app/login/page.tsx) | LoginForm, password visibility, validation, server error, register/recovery links | Sign In |
| `/register` | [register/page.tsx](../src/app/register/page.tsx) | RegisterForm, signup and OTP steps, resend/cooldown and verify errors | Create Account and Verify Email |
| `/forgot-password` | [forgot-password/page.tsx](../src/app/forgot-password/page.tsx) | ForgotPasswordForm, email → OTP → password reset and completion | Recovery |
| `/offline` | [offline/page.tsx](../src/app/offline/page.tsx) | Service-worker fallback, retry/return flow | Offline setup or route fallback |
| `/home` | [home/page.tsx](../src/app/%28protected%29/home/page.tsx) | OfflineHomeDashboard, cash-flow interaction, financial cards, tracker links and monthly/daily budget sheets | Home tab |
| `/transactions` | [transactions/page.tsx](../src/app/%28protected%29/transactions/page.tsx) | OfflineAccountList and SortableAccountCardList, grouped accounts, add/edit, reorder, archived accounts and trash actions | Accounts tab |
| `/accounts/:id` | [accounts/[id]/page.tsx](../src/app/%28protected%29/accounts/%5Bid%5D/page.tsx) | OfflineAccountDetails, AccountFABRegistrar, balance and TransactionHistory with grouped activity and managed-payment deep link | Account detail |
| `/accounts/archived` | [accounts/archived/page.tsx](../src/app/%28protected%29/accounts/archived/page.tsx) | ArchivedAccountList, view history and unarchive with feedback | Archived Accounts |
| `/trash` | [trash/page.tsx](../src/app/%28protected%29/trash/page.tsx) | OfflineAccountTrashList and AccountTrashList, restore eligibility/countdown and errors | Trash |
| `/categories` | [categories/page.tsx](../src/app/%28protected%29/categories/page.tsx) | CategoriesPageContent and offline manager, default/custom and type sections, icon selection and CRUD confirmations | Categories |
| `/reports` | [reports/page.tsx](../src/app/%28protected%29/reports/page.tsx) | ReportFilters, skeleton, OfflineReportContent, overview, chart/category/account panels and ExportReportModal | Reports tab |
| `/settings` | [settings/page.tsx](../src/app/%28protected%29/settings/page.tsx) | SettingsPageContent, profile, appearance and sign-out entry points, cached read-only state | Settings |
| `/daily-budget` | [daily-budget/page.tsx](../src/app/%28protected%29/daily-budget/page.tsx) | DailyBudgetTracker, month navigator, expandable days, allowance timeline and expense sheets | Daily Budget |
| `/subscriptions` | [subscriptions/page.tsx](../src/app/%28protected%29/subscriptions/page.tsx) | SubscriptionTracker, search/filter, add/edit/details, payment history and undo | Subscriptions |
| `/bills` | [bills/page.tsx](../src/app/%28protected%29/bills/page.tsx) | BillTracker, status/category/search and paid month controls, bill/details/payment dialogs | Bills |
| `/installments` | [installments/page.tsx](../src/app/%28protected%29/installments/page.tsx) | InstallmentTracker, lifecycle/search, plan form, schedule/history and payment sheets | Installments |
| `/ledger` | [ledger/page.tsx](../src/app/%28protected%29/ledger/page.tsx) | OverviewView, outstanding and activity summaries, scoped add menu | Personal Ledger Overview |
| `/ledger/people` | [ledger/people/page.tsx](../src/app/%28protected%29/ledger/people/page.tsx) | PeopleView and PersonDetails, search/status, add/edit/archive/delete, dues and payment history | People |
| `/ledger/recurring` | [ledger/recurring/page.tsx](../src/app/%28protected%29/ledger/recurring/page.tsx) | RecurringView, GroupForm and GroupDetails, members/rates/spans, overdue and payment tools | Recurring Groups |
| `/ledger/expenses` | [ledger/expenses/page.tsx](../src/app/%28protected%29/ledger/expenses/page.tsx) | ExpensesView, ExpenseForm and ExpenseDetails, shares and collection state | Shared Expenses |
| `/ledger/dues` | [ledger/dues/page.tsx](../src/app/%28protected%29/ledger/dues/page.tsx) | DuesView, ManualDueForm and ObligationParts, filter and source-dependent actions | Dues |
| `/ledger/payments` | [ledger/payments/page.tsx](../src/app/%28protected%29/ledger/payments/page.tsx) | PaymentsView, PaymentModal and member payment flows, history, edit/void controls | Payments |

- Navigation and entry points. src/components/layout/nav-items.ts declares desktop Home, Transactions, Subscriptions, Bills, Installments and Reports, with Ledger/Categories/Trash/Settings under More. Mobile exposes Home, Transactions, context-sensitive Add, Reports and More. Account detail registers its account-specific add action. Home links to spending trackers and account details. Installment routes accept selected/add/payment query state, subscriptions and bills accept selected/add, and Reports accepts range/from/to/currency. src/components/ledger/{LedgerNav,LedgerAddHost,LedgerProvider}.tsx own local tabs and the ledger sheet stack.
- Forms and state. Shared Modal, Input, Select, Alert and EmptyState in src/components/ui supply dialog controls, validation/pending/disabled behavior and empty feedback. src/components/transactions/QuickTransactionModal.tsx edits amount/type/account/category/date/time/remark; linked payment controls come from TransactionHistory.tsx. TransactionHistory groups days, filters and progressively reveals results. Preserve account missing/error and no-activity states in OfflineAccountDetails.tsx.
- Secondary flows. AccountModals.tsx owns edit, archive and typed trash confirmations. OfflineAccountTrashList.tsx and ArchivedAccountList.tsx have dedicated empty/error states. MonthlyBudgetModal.tsx and DailyBudgetModals.tsx handle setup/edit/removal. SubscriptionModals.tsx, BillModals.tsx and InstallmentDetailsModal.tsx handle details, lifecycle, delete and payment transitions. SyncReviewSheet.tsx covers pending/rejected/conflicts, retry, discard confirmation and date review. SignOutButton.tsx handles pending-work confirmation. AppearanceMenu.tsx and AccentPicker.tsx own theme and accent interactions.
- Loading and accessibility. src/app/(protected)/reports/page.tsx and ReportsSkeleton.tsx isolate report loading. SectionRefreshIndicator.tsx reflects scoped refresh. Trackers distinguish cold/offline, failed, empty, and filtered-empty data through their hooks, forms and alerts. Retain keyboard/VoiceOver order, Dynamic Type, Reduced Motion, labeled error text and action confirmation in the redesigned screens.

### Ledger interaction details

- LedgerAddHost.tsx opens manual due, shared expense, recurring group, payment or person. LedgerProvider.tsx holds modal navigation and exposes derived payment/obligation data. PeopleView.tsx searches and filters active/owing/archived. PersonDetails.tsx links groups, dues and payment history.
- RecurringView.tsx searches and filters active/inactive groups. GroupDetails.tsx opens member join, contribution change, pause/rejoin/leave, earlier unpaid periods, per-member payment preview and dues-by-period.
- ExpensesView.tsx searches title/category and filters outstanding/settled. ExpenseForm.tsx provides equal or custom allocation with optional unallocated balance and context-specific person selection. ExpenseDetails.tsx opens share history and payment controls.
- DuesView.tsx shows manual dues only, with all/outstanding/overdue/paid and text search. Shared and recurring dues are visible through their parent details and person views. PaymentsView.tsx filters by person and visibly retains voided rows, with live payment count and value excluding voids.
