# Finance Tracker 2.0 · Native iOS migration audit

Repository revision **f9fc913** · 11 December 2026

Finance Tracker includes the core account and transaction features, account archive and Trash, daily and monthly budgets, subscription/bill/installment trackers, a separate Personal Ledger, analytics and three export formats. Its browser PWA keeps a verified owner snapshot and ordered outbox. The native blueprint ports the financial and calendar rules into Swift and uses SwiftUI with SQLite for owner data, a persistent outbox and an authenticated adapter for existing Supabase.

| Inventory | Count and scope |
|---|---|
| Page routes and screens | 23 App Router page routes, including one redirect. 22 screen destinations, with tabs represented when they have routes and sheets counted within their screens. Manifest metadata URL counted separately. |
| Component files | 115 tracked TSX files under src/components, including providers and primitives. |
| Feature groups | 55 total, including 49 user-facing groups. The six primarily internal groups are F006, F049, F051, F052, F054 and F055. |
| Database | 21 application public tables, 141 static runtime Data API/RPC call sites. 24 named SQL routines in 35 definitions/revisions, 10 distinct RPCs invoked at 11 sites. 18 migrations. |
| Offline and sync | 11 PWA offline workflows and 11 synchronization paths. |
| Reports and export | 6 feature groups covering filters, overview/monthly trends, category/account analysis, format generation, export filters, and file-source/delivery behavior. PDF, XLSX and CSV are verified repository outputs. |
| Tests | 26 existing Vitest suites, 394 tests passed. 55 native acceptance specifications created. |
| Open items | 11 unresolved areas. Deployed core schema/RLS, Auth setup and mobile replay deployment are initial cutover gates. |

The architecture decision in this blueprint is to use GRDB and retain current Supabase contracts. The proposal favors a small authenticated HTTPS adapter to preserve replay behavior without a database redesign. Local write/outbox atomicity, entity-specific replay deduplication, foreground retries and verified snapshot reconciliation are central. The audit found no production metadata or runtime parity evidence outside the checkout and local automated suite. The blueprint reports observed limitations including uneven transaction precision enforcement, a Trash-filter difference in monthly budget, and multi-call remote workflows with possible partial commits.

## Documentation

- [Complete project architecture](01_COMPLETE_PROJECT_ARCHITECTURE.md)
- [Complete feature inventory](02_COMPLETE_FEATURE_INVENTORY.md)
- [Screen and navigation inventory](03_SCREEN_AND_NAVIGATION_INVENTORY.md)
- [Component and dependency map](04_COMPONENT_AND_DEPENDENCY_MAP.md)
- [Database schema and relationships](05_DATABASE_SCHEMA_AND_RELATIONSHIPS.md)
- [Financial business rules](06_FINANCIAL_BUSINESS_RULES.md)
- [Supabase integration](07_SUPABASE_INTEGRATION.md)
- [Existing pwa offline architecture](08_EXISTING_PWA_OFFLINE_ARCHITECTURE.md)
- [Native ios offline architecture](09_NATIVE_IOS_OFFLINE_ARCHITECTURE.md)
- [Complete sync engine analysis](10_COMPLETE_SYNC_ENGINE_ANALYSIS.md)
- [Authentication and security](11_AUTHENTICATION_AND_SECURITY.md)
- [Reports and export analysis](12_REPORTS_AND_EXPORT_ANALYSIS.md)
- [Existing test coverage](13_EXISTING_TEST_COVERAGE.md)
- [Swift migration architecture](14_SWIFT_MIGRATION_ARCHITECTURE.md)
- [Feature parity matrix](15_FEATURE_PARITY_MATRIX.md)
- [Acceptance test catalog](16_ACCEPTANCE_TEST_CATALOG.md)
- [Migration risks and dependencies](17_MIGRATION_RISKS_AND_DEPENDENCIES.md)
- [Unresolved questions](18_UNRESOLVED_QUESTIONS.md)
- [Implementation roadmap](19_IMPLEMENTATION_ROADMAP.md)
- [Source file reference index](20_SOURCE_FILE_REFERENCE_INDEX.md)
