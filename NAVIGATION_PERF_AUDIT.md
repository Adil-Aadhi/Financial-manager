# Navigation performance audit (2026-12-15)

Read-only audit. No code changed, no data touched.

## Root cause in one sentence

On every tap, the screen stays on the old page until the server has run 2–7 Supabase queries for the new page. But the client then **ignores most of that data** and renders from IndexedDB, which it already had.

## How a tap works today

1. Tap a nav link → the router asks the server for the new page (RSC request).
2. Proxy verifies the JWT (fast, local ES256 check, ~15 ms).
3. The page component (`export const instant = false`, no `loading.tsx`, no Suspense) awaits:
   `getAuthenticatedUserProfile()` (getClaims + `profiles` query) → page data queries.
4. Only when **all** of that finishes is anything sent, so the old screen stays frozen.
5. The client mounts `Offline*` components, which call `useLiveQuery` on IndexedDB and **prefer the local snapshot** over the server props (e.g. `OfflineHomeDashboard.tsx:166`: `snapshot={localSnapshot?.snapshot ?? serverSnapshot}`).

So the server round trip is on the critical path, but its result is mostly a fallback for a first visit before IndexedDB is filled.

## Findings, ranked by impact

| # | Issue | Where | Cost per tap |
|---|-------|-------|--------------|
| 1 | Every protected page blocks on server data (`instant = false`, top-level `await`, no `loading.tsx` or Suspense) | all `src/app/(protected)/**/page.tsx` | the full server time below, with a frozen screen and no feedback |
| 2 | **Home downloads the entire transaction history** with a category join, no date filter, no limit | `home/page.tsx:41-45` | grows with every transaction you add. This is the heaviest page and gets slower month by month |
| 3 | **Transactions page runs 4 queries in sequence** (accounts → archived ids → all transactions for totals), plus legacy fallbacks | `transactions/page.tsx:22,70,84` | ~4 round trips in series. Totals pull every transaction row to sum in JS |
| 4 | Account details runs up to 5–6 queries in sequence | `accounts/[id]/page.tsx:43-146` | ~5 round trips in series |
| 5 | Bills, Subscriptions and Installments page through payments 1,000 rows at a time, in series, after the parent query | `lib/supabase/bills.ts:24`, `subscriptions.ts:33`, `installments.ts:58,75,123,136` | 2–4 round trips in series |
| 6 | Auth is fetched twice per request path: the layout awaits `getAuthenticatedUserProfile()` and then each page awaits it again. It is `cache()`-deduped in one request, but on a soft nav the page still pays getClaims + a `profiles` query before its own data | `(protected)/layout.tsx:12`, every page | +1 round trip per tap (the `profiles` row) |
| 7 | After every online save: `revalidatePath` (4–5 paths) in the action **and** `router.refresh()` in the client | 16 `router.refresh()` sites, 59 `revalidatePath` calls | each save re-runs the whole current page on the server (finding 2/3 queries again), while IndexedDB already shows the change |
| 8 | Online navigation can't use the SW cache: RSC is network-first, so a slow network means a slow tap even though a cached copy exists | `public/sw.js:220` | as slow as the network; airplane mode is faster than a weak connection |
| 9 | Leftover TEMPORARY perf code ships to prod (no-op unless `localStorage.ftPerf="1"`, so the cost is small) | `src/lib/perf.ts`, `PerfOverlay`, 7× `useLocalContentMark` | small bundle cost only |

Fine already, no action needed: proxy uses `getClaims()` (local verify), bootstrap refresh has a 10-minute freshness window, jsPDF/ExcelJS are lazy-imported, Vercel and Supabase are both in Singapore.

## Measured (browser pane, not signed in)

- Edge-cached file: ~85 ms. Prerendered `/login` HTML from the edge: ~190–200 ms (bom1).
- So the network floor is ~100–200 ms. Everything above that on a signed-in tap is server work from findings 1–6.
- Signed-in pages could not be measured here: the pane has no session and I won't type your password. To measure on your iPhone or in Brave, run `localStorage.ftPerf="1"` in the console, reload, navigate between tabs, and the overlay shows `routeMs` (tap → page visible) vs `localMs` (IndexedDB data visible).

## Recommended fixes (best payoff first)

### A. Stop blocking the tap on the server (biggest win; fixes 1, 6, and hides 2–5)
The client already renders from IndexedDB, so let the route render it right away:
- Move the session read out of the layout's top-level `await` (Next 16 guide "Authentication with Cache Components": push it into a component behind `<Suspense>`, pass `userPromise` through context, unwrap with `use()`). The proxy already redirects signed-out users, so security is unchanged.
- Per page: render the `Offline*` component immediately with the owner id from context, and put the server-data fetch inside `<Suspense>` as an optional "first visit" seed. Or drop it where IndexedDB is always filled by `OfflineDataProvider`.
- Then remove `export const instant = false` page by page. Next's dev overlay validation will flag what still blocks.
- Pilot on `/home` (heaviest), then roll out. This is the already-planned "Step 3, Phases 2–4".
- Expected result: tap → page in ~1 frame plus an IndexedDB read (tens of ms), no matter the network.

### B. Quick wins that don't change architecture (do these first if A is too big a change right now)
1. **Add `loading.tsx`** (skeleton) to `(protected)`, or at least to the heavy routes. The tap gets instant visual feedback instead of a frozen screen. ~1 file each, very low risk.
2. **Home: don't fetch all transactions.** It needs per-account balances plus recent items plus this month. Use a DB aggregate (view/RPC for balances) plus `limit(N)` for recent ones. This stops the page slowing down as data grows.
3. **Transactions: compute totals in SQL** (one RPC/view grouped by account) and fold the archived filter into the first query (`archived_at is null`). 4 serial trips → 1.
4. **Parallelise the serial queries** in `accounts/[id]`, `bills.ts`, `subscriptions.ts`, `installments.ts` with `Promise.all` where they don't depend on each other.
5. **Drop the legacy `42703` fallback branches** now that all migrations are applied (memory says archive and earlier migrations are applied). Less code, and no extra trips on error paths.

### C. Mutations (fixes 7)
- Pick one refresh path: IndexedDB plus `markOfflineDataStale()` already updates the UI, so remove `router.refresh()` after online saves, and narrow `revalidatePath` to what's needed (or `refresh()`/tags). The planned "Phase 5".

### D. Cleanup
- Remove the TEMPORARY perf code (finding 9) once A is measured.

## Suggested order
1. B1 (`loading.tsx`): instant feedback, tiny change.
2. B2 + B3: Home and Transactions server queries. Needs one SQL migration that you apply yourself.
3. A on `/home` as a pilot, measure with the perf overlay on iPhone, then roll out.
4. C, then D.

## Data safety note for whoever implements this
None of these fixes modify or delete existing rows. B2/B3 add read-only views/RPCs. Test against a branch DB or local data, never by editing the real account.
