# Implementation roadmap

1. **Freeze the baselines.** Use tracked code and tests as the behavior baseline. Collect approved staging schema, Auth policies, RPC contracts and synthetic financial fixture exports. Resolve base DDL, Trash and precision questions before persisting incompatible assumptions.
2. **Build auth, local storage and read only vertical slices.** Develop owner activation and protected SQLite, migrate snapshot staging, and render Home, Accounts and Transactions on a warmed store. Pass owner isolation, India date and cold/offline navigation checks.
3. **Introduce core commands and sync.** Add the mobile replay adapter and durable native outbox, then account lifecycle, category and transaction commands. Require dependent-order, duplicate, retry, process-kill and conflict fixtures on staging before opening writes to users.
4. **Bring budgets, trackers and ledger to parity.** Add monthly/daily budget, subscriptions, bills, installments and ledger. Prioritize linked installment transactions, ledger recurring IDs/rates/spans and fault injection across linked graphs or multi-call mutations.
5. **Complete reporting and data delivery.** Reproduce on-screen calculations, report filters and all file formats with golden parse tests for multi-currency, archive/Trash, carry-in, and online versus offline source semantics.
6. **Run side-by-side migration validation.** Use the web and iOS clients against a controlled backend. Cover concurrent edits, device restart, stale schema, staged rollout, revoked sessions, long histories, Dynamic Type and VoiceOver. Verify web pending changes are synced before users switch devices.
7. **Release with parity sign-off.** Update the matrix only when a native feature earns its status. Audit privacy and ledger/financial discrepancies, establish rollback to the compatible web client and prioritize optional iOS extensions after release.

This repository deliverable ends at the blueprint. Native implementation, deployment, data transfer and schema changes are future phases.
