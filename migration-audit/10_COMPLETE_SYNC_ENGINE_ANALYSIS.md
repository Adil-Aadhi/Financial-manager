# Synchronization engine

| ID | Workflow | Source and observable guarantee |
|---|---|---|
| S01 | Authenticate and activate | OfflineDataProvider.tsx handles browser auth events and isolates owner switches. useOfflineRefresh.ts activates the protected route owner supplied by its server page. AuthenticatedAppProvider.tsx supplies context. bootstrap.ts runBootstrap verifies received Supabase user against expected user before processing. |
| S02 | Initial pull | bootstrap.ts downloadSnapshot pages database tables, normalizes legacy dates/shapes, verifies totals and capabilities. commitSnapshot swaps owner rows atomically and overlays the live outbox read inside the commit. |
| S03 | Refresh/incoming | markOfflineDataStale + scopes, freshness and forced refresh. Reconnect/foreground and after outbox drain. Pull is full snapshot and no Realtime subscription, ordered changefeed, watermark or tombstone stream is in source. Remote deletes reconcile through snapshot replacement. |
| S04 | Write and enqueue | mutations.ts runMutation/shouldWriteLocally and ledgerMutations.ts mutateLedger choose direct/optimistic paths. IndexedDB row writes and outbox enqueue remain atomic in supported local paths. Entries never sent can coalesce. |
| S05 | Claim/send | sync.ts startSyncEngine triggers startup, visibility, online and local changes. runSync uses Web Locks when available plus memory mutex, recovers syncing rows, claims pending prefix and sends up to 25. |
| S06 | Validate and apply | syncOutboxAction verifies getUser. runSyncBatch validates the batch and owner, sorts by seq, returns results through first rejection/retry. Entity handlers validate references and permissions. Same entity IDs, equal columns, natural keys and missing deletes support retries. Categories have no updated_at. |
| S07 | Ack and reconcile | settle updates outbox and related local metadata atomically. Applied/already-applied removes entry, records conflict if present, and re-bases later pending same-record versions. Unreached entries return to pending. A drained queue triggers forced pull. |
| S08 | Retry and restart | Network failure backs off from 5 seconds doubling to 5 minutes, visibility gates scheduled work. Temporary server failure becomes failed at 8 attempts. Interrupted syncing returns to pending. Retries preserve IDs. |
| S09 | Blockers and review | Failed, syncing and not-yet-due entries block dependent operations only. SyncReviewSheet offers retries, explicit discard and conflict dismissal. Ambiguous old date edits require review and can restore server date into local row. |
| S10 | Auth and isolation | Auth/wrong-user requeues claimed rows and pauses. Resume with verified same owner. Privacy cleanup and guarded snapshot commits handle account switches. |
| S11 | Multi-row payment/ledger replay | Subscription/bill payment and parent updates can span calls. Installment payment/transaction and ledger expense/share RPC operations are database transactions. An ordered group of ledger ops is not a single database transaction. |

### Durable queue

The browser has one mutation outbox and a separate conflict log. src/lib/offline/db.ts OutboxEntry and src/lib/sync/types.ts SyncOperation define seq, opId, ownerId, entity/id, CREATE/UPDATE/DELETE, payload, baseUpdatedAt, updatedAt/editedAt, optional transaction date intent, status, attempts, error, nextAttemptAt and review reason. pending → syncing → removed for acknowledged results, pending on transport or transient error, failed on permanent rejection or retry cap, back to pending on explicit retry. Missing batch entries are unclaimed. The conflict log persists outcome, timestamps, operation summary and IDs until dismissal. Native equivalents use recovery after DB open, durable refresh-needed, and a single writer even during scene/background overlap.

mutations.ts runMutation uses direct online writes when no owner outbox exists. A failed direct request is surfaced without automatically enqueuing it because the remote commit may already have happened. Locally, unsent create + delete can cancel out for movable entities. Other coalescing preserves dependency order, and any attempted op keeps its op ID and payload. Legacy date review resaves merge preserved field changes into a newly identified op.

Coalescing is limited by queuePolicy.ts canCoalesce to pending entries with zero attempts. dependsOn blocks same record, transaction/account/category, category deletion behind relevant transaction writes, subscription/bill payment and parent, installment plan/account/transaction and previous transaction references, and ledger graph edges in ledgerQueue.ts. Snapshot overlay intentionally preserves pending and failed mutations, including cross-table payment effects. Replay deduplication is handler-specific and does not persist a global opId receipt record on Supabase. Capable of harmless retries given equivalent state does not imply exactly-once effects across all concurrent updates.

src/lib/server/syncApply.ts lastWriteWins compares observed base with current server updated_at and uses the later valid edit timestamp against server version, with client time clamped at server time. Domain rules and idempotence checks govern before/around the comparison. New/missing IDs, legacy rows and special RPCs have handler-specific paths. Surfaced conflict records are not universal for every entity. Failure mid-batch can leave the acknowledged prefix committed. For native v1 keep the same semantics, including delete behavior and user-visible date review. For compensation and ambiguous multi-call operations first prove replay via staging fault injection.

```mermaid
sequenceDiagram
  participant U as User
  participant L as Owner SQLite or IndexedDB
  participant S as Sync worker
  participant B as Authenticated replay service
  U->>L: Validate, persist row and outbox together
  L-->>U: Publish optimistic state
  S->>L: Recover leases and claim runnable prefix
  S->>B: Send stable IDs, sequence and base versions
  B-->>S: Acknowledged prefix and first failure
  S->>L: Settle, rebase or persist retry/review
  S->>B: Fetch fresh snapshot when drained
  S->>L: Publish cloud rows plus remaining local intent
```

```mermaid
sequenceDiagram
  participant N as Native app
  participant P as Postgres RPC
  participant D as Durable outbox
  N->>D: Persist installment payment and projected expense
  N->>P: Replay save_installment_payment
  P->>P: Lock and validate graph, write payment and expense
  Note over N,P: Response may be lost after database commit
  N->>P: Reconcile same payment ID and intended state
  N->>D: Acknowledge only when committed state is proven
```

```mermaid
sequenceDiagram
  participant C as Client
  participant A as Auth
  participant Q as Owner queue
  C->>Q: Claim pending changes
  C->>A: Refresh or verify session
  A-->>C: Expired, revoked or wrong owner
  C->>Q: Release claim without deleting work
  C->>A: Sign in as original owner
  C->>Q: Schedule replay and refresh
```
