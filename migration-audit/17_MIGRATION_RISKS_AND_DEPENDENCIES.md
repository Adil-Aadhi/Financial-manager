# Migration risks and dependencies

| Priority | Risk and evidence | Release gate |
|---|---|---|
| Critical | Base account/transaction/profile DDL and policies absent from source. Existing columns may differ by migration age. src/lib/offline/bootstrap.ts and src/lib/supabase/reports.ts contain probes/fallbacks. | Approved staging schema inventory, two-owner authorization checks and capture of actual error results. |
| Critical | Mobile needs authenticated replay with existing validation, idempotence and conflict behavior. src/app/actions/sync.ts is a browser-coupled Next entry. | Choose gateway deployment and verify identical ordered response, validation, retry and RLS authorization under JWT. |
| Critical | Subscription/bill parent advancement and ordered ledger graph can partially commit. syncApply.ts and ledgerSyncApply.ts. | Exercise transport loss at every substep and reconcile by row state. Preserve payment/transaction atomicity through the installment RPCs. |
| Critical | Financial date and precision differences. src/lib/transactions.ts, QuickTransactionModal.tsx and report/SQL helpers. | Fixtures around midnight IST, leap/month-end, large decimals and legacy dates or times. Verify aggregates per feature. |
| High | Scope mismatches between budget, Home, report and export eligibility. | Approve intentional behavior with current SQL and cloud data before freezing parity fixtures. |
| High | Owner switching, locked-device SQLite and network tasks might expose private state. | Prove identity gating, cancellation, Data Protection and cache/session purge on real hardware. |
| High | Long pulls and export may span data changes. Counts, default server caps and 20,000-row report fallback matter. | Scale tests for high-cardinality histories and end-of-page consistency; deterministic ordering and recoverable errors. |
| High | Browser-only unsynced data and preferences are platform-local. | Plan transition with outbox drain for each web owner. Verify new app initializes from the same surviving cloud records. |
| Medium | XLSX compatibility and PDF font/number choices vary from browser writers. | Parse generated exports and compare expected columns/cells/subtotals from fixtures. |
| Medium | iOS OS scheduling restrictions affect background retries. | Reliable foreground convergence and correct paused state under background expiration. |

Optional backend work after parity may add transactionally stored idempotency receipts, a change feed with deletions and revisions, or existing multi-call payment effects consolidated behind RPC. These require independent rollout decisions. The first release depends on the present schema contracts, deployment ownership for any mobile gateway, approved staging, Apple platform tools, fixtures and test devices.
