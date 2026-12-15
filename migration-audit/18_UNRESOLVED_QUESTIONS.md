# Unresolved questions

| ID | Open item | Evidence and verification required |
|---|---|---|
| U01 | Exact deployed base schema | Definitions for profiles, accounts and transactions predate tracked migrations. Obtain staging schema metadata for IDs, constraints, nullable/legacy fields, account group/type/currency, decimal scale, indexes, FKs/triggers and physical deletion. |
| U02 | Deployed RLS and grants | Repository verifies new table policies only. Verify profile/account/transaction policies, migration sequence, RPC overload visibility, grants and cross-owner behavior with disposable identities. |
| U03 | Profile provisioning and Auth project | Inspect signup/recovery templates, confirmation settings, profile provisioning trigger, JWT expiry and refresh policy on approved staging. Registration code assumes the cloud setup. |
| U04 | Account Trash lifecycle | Tracked migration defines both the ten-day restore cutoff and hourly pg_cron purge with account-to-transaction cascade. Confirm the deployed job is enabled, its latest execution, and purge reconciliation in staging. |
| U05 | Monthly budget versus Trash and legacy data | SQL and local logic lack the Home deleted_at filter. Determine effective deployed visibility and verify orphan/legacy inclusion separately. |
| U06 | Precision and numeric aggregation | Base transaction and opening amount type/scale, representable signed range and carry/rounding parity across formulas need fixtures from the actual schema. Compare legacy large/over-precision data. |
| U07 | Native replay transport | Choose deployment and Auth verification for an HTTPS adapter retaining runSyncBatch contract. Direct CRUD alternative requires proof of equivalent validation and multi-call recovery. |
| U08 | Race/replay guarantees | Verify edits during pull, archive versus transaction, same target concurrent timestamps, partial bill/subscription effects, linked expense drift, ledger partial graph and conflict reporting. |
| U09 | Device-data migration | Browser caches, ordering/appearance and pending operations reside on the browser. Decide whether users need local preference import or a managed transition for devices with failed writes. |
| U10 | Minimum iOS version, dependencies and privacy boundary | Select deployment target, supported dependency versions, tolerated background access while locked and shared extension data policy. |
| U11 | Report consistency at scale | Count checks detect some offset page changes. Establish expected snapshot behavior on concurrent changes and acceptable limits for medium and large exports. |

The acceptance tests specify native-visible behavior. Live evidence and unresolved decisions should be recorded in this document before enabling the relevant feature on the production backend.
