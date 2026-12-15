# Swift migration architecture

Keep backend and domain parity in the first native release. Structure the app into SwiftUI navigation and feature views, typed domain rules, repositories exposing observable SQLite state, GRDB storage, a serial SyncEngine actor and authenticated Supabase/HTTPS adapters. Separate calendar dates, wall times, cloud instants, currency codes and decimal/money units. Keep web naming at the wire boundary and map it into domain types.

| Boundary | Responsibility |
|---|---|
| Features | Auth, Home, Accounts, Transactions, Categories, Reports, Settings, Budgets, Subscription/Bill/Installment trackers and Personal Ledger. Screens observe owner repository queries and report readiness, pending and failed states. |
| Domain | Port field rules, policies and calendar/schedule algorithms as pure Swift functions; fixtures tie every result to TypeScript or SQL source. Installment and ledger command projections maintain the same linked aggregate semantics. |
| Persistence | Store normalized cloud mirror + pending projection and outbox, use GRDB migrations, owner-specific DB and privacy controls. See [native offline](09_NATIVE_IOS_OFFLINE_ARCHITECTURE.md). |
| Sync/browser compatibility | Use the same cloud IDs and live schema, preserve stable date-intent and version semantics, gateway reuse of replay code where needed. Map network/auth/conflict states to domain outcomes and avoid rereading remote data directly from views. |
| Export | Capture a coherent data generation and render all three formats asynchronously with progress and cancellation. Golden fixture validation verifies financial equivalence. |

Use TabView and NavigationStack for main destinations, sheets for entry and scoped review, an iOS-aware calendar control configured for finance dates, and Swift Charts for dashboard/report series. Platform opportunities after parity include Liquid Glass where supported, haptics, Face ID local privacy, Home and Lock Screen WidgetKit surfaces using redacted/snapshot data, Siri and Shortcuts via App Intents, and opt-in Spotlight indexing with immediate purge on logout. Any extension access needs a privacy and shared-store decision. Keep native opportunities outside the parity release gate.

Recommended first dependency baseline is a pinned stable supabase-swift release, a pinned GRDB release compatible with the iOS deployment target, Apple framework integrations and a reviewed XLSX writer. Verify SDK Auth storage, date/Decimal encoding and RPC errors before committing versions. Supabase Swift v3 was announced as public alpha in November 2026, so recheck release status when choosing the production dependency. [Supabase Swift v3 changelog](https://supabase.com/changelog/supabase-swift-v3-alpha) · [SwiftUI](https://developer.apple.com/documentation/swiftui/)
