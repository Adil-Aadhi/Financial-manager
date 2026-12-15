# Project architecture

Finance Tracker is an App Router application on Next.js 16.4.5, React 19 and strict TypeScript. @/ resolves to src first. next.config.ts enables cache components and partial prefetching and sets the Turbopack root to the parent. package.json and package-lock.json identify the application and its dependencies. README.md is the starter readme. No workspace packages, Pages Router, middleware.ts, standalone application API route handlers, or CI workflows were found in the tracked file inventory. src/proxy.ts is the request proxy. src/app/manifest.ts supplies standalone PWA metadata, public/sw.js handles caching, and .claude/launch.json is development launch configuration.

```mermaid
flowchart LR
  UI[App Router pages and client components] --> DB[Dexie snapshots and outbox]
  UI --> SA[Authenticated Next Server Actions]
  DB --> Sync[Browser foreground sync]
  Sync --> SA
  UI --> Read[Server loaders and browser snapshot loader]
  Read --> SB[Supabase Auth and PostgREST]
  SA --> SB
  SB --> PG[Postgres RLS and RPCs]
  SW[Service worker] --> Cache[HTML RSC and asset caches]
```

- Product bootstrap. src/app/layout.tsx installs theme, accent, timezone and launch initializers, OfflineDataProvider, ServiceWorkerRegistration, AppLaunchScreen and PendingChangesNotice. src/app/(protected)/layout.tsx gates and mounts AuthenticatedAppProvider and AppShell. src/app/(protected)/ledger/layout.tsx adds the ledger snapshot and navigation scope.
- State. Component React state and hooks handle forms and filters. ThemeProvider and FABContext provide preferences and contextual actions. LedgerProvider builds a read model. Dexie and dexie-react-hooks provide reactive outbox and device-data reads. src/lib/offline/activeOwner.ts and sync.ts expose external stores. No Redux or equivalent application store.
- Validation and presentation. React Hook Form, Zod, shared field rules, Sonner feedback, Lucide icons, Tailwind with Aurora Glass tokens, dnd-kit sorting and Recharts. See DESIGN.md, src/app/globals.css and src/components/ui.
- Server. @supabase/ssr handles cookies for web clients. A pg_cron job purges expired Trash accounts and the account foreign key cascades to transactions (20261105034309_account_trash.sql). Business writes enter src/app/actions; newer tracker and ledger actions also call the same application routines as replay. Postgres SQL migrations add database checks, policies, aggregates and atomic RPCs. Next cache revalidation and browser events are separate from cloud data replication.
- Browser output. jsPDF and jspdf-autotable generate PDF, ExcelJS generates workbooks and bespoke encoding generates CSV. Native iOS will need equivalent export outputs and observable state, not web route caching.
- Local infrastructure. src/lib/perf.ts and src/components/perf/PerfOverlay.tsx provide development measurements. public assets include product mark, PNG touch/manifest icons and starter SVGs. Installed Next documentation to retain when working on the web code is under node_modules/next/dist/docs/01-app/01-getting-started (project structure, Server/Client Components, Mutating Data and Proxy).
