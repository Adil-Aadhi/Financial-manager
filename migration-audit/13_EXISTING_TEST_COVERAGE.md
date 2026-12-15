# Existing automated test coverage

**26 suites and 394 tests passed** with `node node_modules/vitest/vitest.mjs run --no-cache`. vitest.config.ts uses the Node environment, src/**/*.test.ts and fake-indexeddb/auto. No production database calls were required for this run. The repository has no tracked browser E2E, native, hosted Postgres integration or standalone component-render test suite. The cash-flow case exercises component calculations.

| Suite | Main coverage |
|---|---|
| [src/app/actions/accounts.test.ts](../src/app/actions/accounts.test.ts) | Account actions including legacy schema compatibility |
| [src/app/actions/transactions-installments.test.ts](../src/app/actions/transactions-installments.test.ts) | Managed installment transaction restrictions |
| [src/components/home/cashFlow.test.ts](../src/components/home/cashFlow.test.ts) | Dashboard cash-flow computation |
| [src/lib/account-summary.test.ts](../src/lib/account-summary.test.ts) | Account inclusion and summary aggregate rules |
| [src/lib/bills.test.ts](../src/lib/bills.test.ts) | Bill cadence, estimates and validation |
| [src/lib/dailyBudget.test.ts](../src/lib/dailyBudget.test.ts) | Daily allowance and date calculations |
| [src/lib/installments.test.ts](../src/lib/installments.test.ts) | Installment schedule, amount and coverage |
| [src/lib/ledger.test.ts](../src/lib/ledger.test.ts) | Ledger balance, splits, recurring periods and due origin |
| [src/lib/month.test.ts](../src/lib/month.test.ts) | Month and calendar boundaries |
| [src/lib/offline/account-groups.test.ts](../src/lib/offline/account-groups.test.ts) | Offline account grouping and preservation |
| [src/lib/offline/bills.test.ts](../src/lib/offline/bills.test.ts) | Offline bills and payment handling |
| [src/lib/offline/daily-budget.test.ts](../src/lib/offline/daily-budget.test.ts) | Local daily budget mutations |
| [src/lib/offline/installments-replay.test.ts](../src/lib/offline/installments-replay.test.ts) | Installment replay and snapshot overlay |
| [src/lib/offline/installments.test.ts](../src/lib/offline/installments.test.ts) | Local installment mutations |
| [src/lib/offline/ledger.test.ts](../src/lib/offline/ledger.test.ts) | Offline ledger generation and queue |
| [src/lib/offline/offline-regressions.test.ts](../src/lib/offline/offline-regressions.test.ts) | Cross-feature offline regressions |
| [src/lib/offline/subscriptions.test.ts](../src/lib/offline/subscriptions.test.ts) | Offline subscription payment and lifecycle |
| [src/lib/offline/warmRoutes.test.ts](../src/lib/offline/warmRoutes.test.ts) | Route warming |
| [src/lib/reportExport/download.test.ts](../src/lib/reportExport/download.test.ts) | Export download and sharing |
| [src/lib/reportExport/reportExport.test.ts](../src/lib/reportExport/reportExport.test.ts) | Report formats, normalization and financial calculations |
| [src/lib/server/installments-sync.test.ts](../src/lib/server/installments-sync.test.ts) | Installment replay using fake DB |
| [src/lib/server/ledger-sync.test.ts](../src/lib/server/ledger-sync.test.ts) | Ledger replay using fake DB |
| [src/lib/subscriptions.test.ts](../src/lib/subscriptions.test.ts) | Subscription cycle and date calculations |
| [src/lib/supabase/ledger.test.ts](../src/lib/supabase/ledger.test.ts) | Ledger loader compatibility |
| [src/lib/transactionCardOrder.test.ts](../src/lib/transactionCardOrder.test.ts) | Account-card ordering persistence |
| [src/lib/transactions.test.ts](../src/lib/transactions.test.ts) | Transaction dates and legacy date intent |

The fake database suites in src/lib/server use fakeLedgerDb.ts and fakeInstallmentsDb.ts. Those tests cannot establish deployed grants, triggers, concurrent Postgres locking, auth template behavior, Apple background execution, actual iOS file protection or WebKit private cache behavior. Native suites need unit and transaction tests for SQLite, staged live-backend contract tests and XCUITest coverage for navigation, auth, offline edits, process termination and artifact sharing. See [acceptance catalog](16_ACCEPTANCE_TEST_CATALOG.md).
