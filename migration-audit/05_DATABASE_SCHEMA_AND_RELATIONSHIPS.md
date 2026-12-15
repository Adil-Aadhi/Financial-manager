# Database schema and relationships

**Verified repository schema** means definitions in the 18 checked-in migrations. **Observed client contract** means directly used columns and decoded shapes. The first migration presupposes base tables. No live database was queried. Base defaults, types, PK/FK DDL, policy text, deployed constraints/indexes and any external migrations remain open where repository evidence is absent. See [operations and security](07_SUPABASE_INTEGRATION.md).

| Base table | Observed columns and relationship | Repository-proven deltas | Reads and writes |
|---|---|---|---|
| profiles | id (auth subject), full_name, avatar_url, default_currency, created_at, updated_at. Name/avatar can be absent in runtime data. Supported currency INR/USD/AED, fallback USD. PK/FK/defaults not established by base DDL. | src/lib/supabase/profile.ts Profile and getAuthenticatedUserProfile | Single-row lookup by own id, update name/currency/timestamp, no Data API create/delete observed. Auth-side profile creation unresolved. |
| accounts | id and user_id, name, account_type, account_group, opening_balance (numeric-like), currency, created_at, updated_at, deleted_at, archived_at, include_in_summary. App keys by id. Current tag and type shape in src/lib/offline/db.ts and src/app/actions/accounts.ts. | 20261105034309_account_trash.sql adds nullable timestamptz deleted_at and partial index/transition trigger. 20261106134557_account_summary_inclusion.sql adds non-null boolean default true. 20261114120000_account_archive.sql adds nullable timestamptz archived_at and guard. account_group base constraint/default unverified. | Read active, archived or trash via marker filters, full snapshot and export paged separately. Insert and update details or archive/trash state. Authenticated hard delete is revoked. Scheduled SQL deletes expired rows with transaction cascade. |
| transactions | id, user_id, account_id, category_id, type, amount, description, transaction_date, transaction_time, created_at, updated_at. Legacy time optional and category may be absent at read time. Account join observed. | 20261105045051_categories_feature.sql ensures category FK delete RESTRICT. 20261105053208_transaction_time.sql adds nullable time without time zone and history index. 20261105034309_account_trash.sql preserves or replaces account FK with ON DELETE CASCADE. 20261106084513_transaction_date_india_calendar.sql documents timestamptz date storage. 20261114130000_account_archive_row_lock.sql locks target account for new/moved transactions. | Read per account, user snapshot, report/export or installment candidate. Insert/update/delete, with installment guard for generated expenses. |
| categories | id, user_id nullable for defaults, name, type, icon, is_default. Base ID DDL not available. | 20261105045051_categories_feature.sql enforces required name/type/icon, is_default boolean non-null default false and owner/type/name checks. Partial normalized uniqueness for global defaults and owned custom categories. Seeds 6 income and 11 expense rows. Installments migration seeds its default expense category. | Read default + own, main/refresh/report option lists, custom insert/update/delete only. Category usage restricts deletion. |

## Tracked table definitions

The compact column lists retain PostgreSQL types, nullability, defaults and inline constraints. A column with neither NOT NULL nor PRIMARY KEY is nullable unless a later constraint makes it required. Unless listed otherwise, id is UUID primary key default gen_random_uuid(), user_id is non-null UUID default auth.uid() referencing auth.users with delete cascade, and created_at/updated_at are non-null timestamptz default now(). Additions and cross-table constraints are called out below.

### monthly_budgets

[20261105100000_monthly_budget.sql](../supabase/migrations/20261105100000_monthly_budget.sql) defines the table and these field declarations.

- `amount numeric(14, 2) not null`

Named constraints `monthly_budgets_user_id_key `, `monthly_budgets_amount_check`. Singleton amount read via budget loader, upsert by user, delete by user, full snapshot. All snapshot collections use owner scope and 500-row pages ordered by ID where supported. See the policy notes below.

### daily_budget_limits

[20261106180000_daily_budget.sql](../supabase/migrations/20261106180000_daily_budget.sql) defines the table and these field declarations.

- `effective_date date not null`
- `amount numeric(14, 2) not null`

Named constraints `daily_budget_limits_user_date_key `, `daily_budget_limits_amount_check `, `daily_budget_limits_date_check`. Read ordered by effective date, upsert/create and edit by owner/date with stable identity, delete by effective date. All snapshot collections use owner scope and 500-row pages ordered by ID where supported. See the policy notes below.

### daily_budget_expenses

[20261106180000_daily_budget.sql](../supabase/migrations/20261106180000_daily_budget.sql) defines the table and these field declarations.

- `expense_date date not null`
- `amount numeric(14, 2) not null`
- `description text not null`

Named constraints `daily_budget_expenses_amount_check `, `daily_budget_expenses_description_check `, `daily_budget_expenses_date_check`. Read owner expenses with date range and paged ID order, write/patch/hard-delete by ID. All snapshot collections use owner scope and 500-row pages ordered by ID where supported. See the policy notes below.

### subscriptions

[20261108090000_subscriptions_tracker.sql](../supabase/migrations/20261108090000_subscriptions_tracker.sql) defines the table and these field declarations.

- `name text not null`
- `amount numeric(14, 2) not null`
- `currency text not null`
- `billing_cycle text not null`
- `billing_anchor_day smallint not null`
- `start_date date not null`
- `next_payment_date date not null`
- `lifecycle text not null default 'active'`
- `notes text`
- `icon text` nullable, added by [icon migration](../supabase/migrations/20261108090001_add_subscription_icon.sql).

Named constraints `subscriptions_id_user_key `, `subscriptions_name_check `, `subscriptions_amount_check `, `subscriptions_currency_check `, `subscriptions_cycle_check `, `subscriptions_anchor_check `, `subscriptions_dates_check `, `subscriptions_lifecycle_check `, `subscriptions_notes_check`. Read ordered by next date; create, edit/lifecycle, delete; payment replay advances or reverts parent. All snapshot collections use owner scope and 500-row pages ordered by ID where supported. See the policy notes below.

### subscription_payments

[20261108090000_subscriptions_tracker.sql](../supabase/migrations/20261108090000_subscriptions_tracker.sql) defines the table and these field declarations.

- `subscription_id uuid not null`
- `due_date date not null`
- `paid_at timestamptz not null`

Named constraints `subscription_payments_subscription_owner_fkey `, `subscription_payments_cycle_key `, `subscription_payments_due_date_check`. Page by due date for screen; insert and undo by cycle, with owner and parent matching. All snapshot collections use owner scope and 500-row pages ordered by ID where supported. See the policy notes below.

### bills

[20261108090002_bills_tracker.sql](../supabase/migrations/20261108090002_bills_tracker.sql) defines the table and these field declarations.

- `name text not null`
- `category text not null`
- `icon text not null default 'receipt-text'`
- `amount_type text not null`
- `expected_amount numeric(14, 2)`
- `currency text not null`
- `billing_cycle text not null`
- `billing_interval integer not null default 1`
- `billing_anchor_day smallint not null`
- `start_date date not null`
- `next_due_date date not null`
- `reminder_days smallint not null default 0`
- `lifecycle text not null default 'active'`
- `notes text`

Named constraints `bills_id_user_key `, `bills_name_check `, `bills_category_check `, `bills_icon_check `, `bills_amount_type_check `, `bills_expected_amount_check `, `bills_currency_check `, `bills_cycle_check `, `bills_interval_check `, `bills_anchor_check `, `bills_dates_check `, `bills_reminder_check `, `bills_lifecycle_check `, `bills_notes_check`. Read ordered by next due date; create, edit/lifecycle, delete; payment replay maintains current due date. All snapshot collections use owner scope and 500-row pages ordered by ID where supported. See the policy notes below.

### bill_payments

[20261108090002_bills_tracker.sql](../supabase/migrations/20261108090002_bills_tracker.sql) defines the table and these field declarations.

- `bill_id uuid not null`
- `due_date date not null`
- `expected_amount numeric(14, 2)`
- `actual_amount numeric(14, 2) not null`
- `payment_date date not null`
- `paid_at timestamptz not null default now()`
- `status text not null default 'paid'`

Named constraints `bill_payments_bill_owner_fkey `, `bill_payments_cycle_key `, `bill_payments_expected_check `, `bill_payments_actual_check `, `bill_payments_dates_check `, `bill_payments_status_check`. Page by due date; confirm/edit/remove by ID and enforce one due cycle per bill. All snapshot collections use owner scope and 500-row pages ordered by ID where supported. See the policy notes below.

### installment_plans

[20261108120000_installments_tracker.sql](../supabase/migrations/20261108120000_installments_tracker.sql) defines the table and these field declarations.

- `name text not null`
- `description text`
- `plan_type text not null`
- `provider text not null`
- `product_category text not null`
- `icon text not null default 'smartphone'`
- `original_amount numeric(14, 2) not null`
- `down_payment numeric(14, 2) not null default 0`
- `financed_amount numeric(14, 2) not null`
- `interest_amount numeric(14, 2) not null default 0`
- `additional_fees numeric(14, 2) not null default 0`
- `total_repayment_amount numeric(14, 2) not null`
- `currency text not null`
- `installment_count integer not null`
- `default_installment_amount numeric(14, 2) not null`
- `billing_cycle text not null`
- `billing_interval integer not null default 1`
- `start_date date not null`
- `first_due_date date not null`
- `reminder_days smallint not null default 3`
- `lifecycle text not null default 'active'`
- `notes text`

Named constraints `installment_plans_id_user_key `, `installment_plans_name_check `, `installment_plans_description_check `, `installment_plans_type_check `, `installment_plans_provider_check `, `installment_plans_category_check `, `installment_plans_icon_check `, `installment_plans_amounts_check `, `installment_plans_count_check `, `installment_plans_installment_check `, `installment_plans_currency_check `, `installment_plans_cycle_check `, `installment_plans_interval_check `, `installment_plans_dates_check `, `installment_plans_reminder_check `, `installment_plans_lifecycle_check `, `installment_plans_notes_check`. Read ordered by first due date; create, edit/lifecycle, delete with payment constraints. All snapshot collections use owner scope and 500-row pages ordered by ID where supported. See the policy notes below.

### installment_payments

[20261108120000_installments_tracker.sql](../supabase/migrations/20261108120000_installments_tracker.sql) defines the table and these field declarations.

- `installment_plan_id uuid not null`
- `installment_number integer not null`
- `kind text not null default 'installment'`
- `covers_through integer not null`
- `due_date date not null`
- `expected_amount numeric(14, 2) not null`
- `actual_amount numeric(14, 2) not null`
- `payment_date date not null`
- `payment_method text not null`
- `account_id uuid references public.accounts (id) on delete set null`
- `transaction_id uuid references public.transactions (id) on delete set null`
- `transaction_origin text`
- `notes text`
- `paid_at timestamptz not null default now()`

Named constraints `installment_payments_plan_owner_fkey `, `installment_payments_sequence_key `, `installment_payments_transaction_key `, `installment_payments_number_check `, `installment_payments_kind_check `, `installment_payments_amounts_check `, `installment_payments_dates_check `, `installment_payments_method_check `, `installment_payments_method_refs_check `, `installment_payments_notes_check`. Page by sequence; detail lookup by account or transaction. Dedicated save/delete RPCs are authoritative. All snapshot collections use owner scope and 500-row pages ordered by ID where supported. See the policy notes below.

### ledger_people

[20261112090000_personal_ledger.sql](../supabase/migrations/20261112090000_personal_ledger.sql) defines the table and these field declarations.

- `name text not null`
- `phone text`
- `notes text`
- `archived_at timestamptz`

Named constraints `ledger_people_id_user_key `, `ledger_people_name_check `, `ledger_people_phone_check `, `ledger_people_notes_check`. People CRUD/archive, name uniqueness for active people, owner checks. All snapshot collections use owner scope and 500-row pages ordered by ID where supported. The ledger server loader independently pages by ID. See the policy notes below.

### ledger_groups

[20261112090000_personal_ledger.sql](../supabase/migrations/20261112090000_personal_ledger.sql) defines the table and these field declarations.

- `name text not null`
- `description text`
- `frequency text not null default 'monthly'`
- `frequency_interval integer not null default 1`
- `start_date date not null`
- `due_offset_days smallint not null default 0`
- `is_active boolean not null default true`
- `currency text not null`

Named constraints `ledger_groups_id_user_key `, `ledger_groups_name_check `, `ledger_groups_description_check `, `ledger_groups_frequency_check `, `ledger_groups_interval_check `, `ledger_groups_start_check `, `ledger_groups_due_offset_check `, `ledger_groups_currency_check`. Recurring group CRUD and activation. Deletion uses ledger_delete_group and currency locks after dues exist. All snapshot collections use owner scope and 500-row pages ordered by ID where supported. The ledger server loader independently pages by ID. See the policy notes below.

### ledger_members

[20261112090000_personal_ledger.sql](../supabase/migrations/20261112090000_personal_ledger.sql) defines the table and these field declarations.

- `group_id uuid not null`
- `person_id uuid not null`
- `joined_on date not null`

Named constraints `ledger_members_id_user_key `, `ledger_members_group_person_key `, `ledger_members_group_fkey `, `ledger_members_person_fkey `, `ledger_members_joined_check`. Membership rows written through generic ledger handler; per-group person uniqueness and owner composite refs. All snapshot collections use owner scope and 500-row pages ordered by ID where supported. The ledger server loader independently pages by ID. See the policy notes below.

### ledger_member_rates

[20261112090000_personal_ledger.sql](../supabase/migrations/20261112090000_personal_ledger.sql) defines the table and these field declarations.

- `member_id uuid not null`
- `effective_from date not null`
- `amount numeric(14, 2) not null`

Named constraints `ledger_member_rates_member_fkey `, `ledger_member_rates_date_key `, `ledger_member_rates_amount_check `, `ledger_member_rates_date_check`. Effective rate history written through generic ledger handler; member/effective date is unique. All snapshot collections use owner scope and 500-row pages ordered by ID where supported. The ledger server loader independently pages by ID. See the policy notes below.

### ledger_member_spans

[20261112090000_personal_ledger.sql](../supabase/migrations/20261112090000_personal_ledger.sql) defines the table and these field declarations.

- `member_id uuid not null`
- `from_date date not null`
- `to_date date`
- `end_reason text`

Named constraints `ledger_member_spans_member_fkey `, `ledger_member_spans_range_check `, `ledger_member_spans_reason_check`. Participation spans written through generic ledger handler; only one open span per member. All snapshot collections use owner scope and 500-row pages ordered by ID where supported. The ledger server loader independently pages by ID. See the policy notes below.

### ledger_expenses

[20261112090000_personal_ledger.sql](../supabase/migrations/20261112090000_personal_ledger.sql) defines the table and these field declarations.

- `title text not null`
- `description text`
- `total_amount numeric(14, 2) not null`
- `expense_date date not null`
- `category text`
- `allow_unallocated boolean not null default false`
- `currency text not null`

Named constraints `ledger_expenses_id_user_key `, `ledger_expenses_title_check `, `ledger_expenses_description_check `, `ledger_expenses_amount_check `, `ledger_expenses_date_check `, `ledger_expenses_category_check `, `ledger_expenses_currency_check`. Save/delete via RPC with atomic share changes and paid-history rules. All snapshot collections use owner scope and 500-row pages ordered by ID where supported. The ledger server loader independently pages by ID. See the policy notes below.

### ledger_obligations

[20261112090000_personal_ledger.sql](../supabase/migrations/20261112090000_personal_ledger.sql) defines the table and these field declarations.

- `person_id uuid not null`
- `source text not null`
- `group_id uuid`
- `member_id uuid`
- `period_start date`
- `expense_id uuid`
- `title text not null`
- `amount numeric(14, 2) not null`
- `due_date date not null`
- `currency text not null`
- `note text`
- `origin text` required following backfill, checks in [due origin migration](../supabase/migrations/20261112180000_ledger_due_origin.sql).

Named constraints `ledger_obligations_id_user_key `, `ledger_obligations_person_fkey `, `ledger_obligations_member_fkey `, `ledger_obligations_expense_fkey `, `ledger_obligations_source_check `, `ledger_obligations_shape_check `, `ledger_obligations_title_check `, `ledger_obligations_amount_check `, `ledger_obligations_due_check `, `ledger_obligations_note_check `, `ledger_obligations_currency_check`. Save/delete via RPC for eligible dues, shared rows controlled by expense RPC. Adds origin after initial schema. All snapshot collections use owner scope and 500-row pages ordered by ID where supported. The ledger server loader independently pages by ID. See the policy notes below.

### ledger_payments

[20261112090000_personal_ledger.sql](../supabase/migrations/20261112090000_personal_ledger.sql) defines the table and these field declarations.

- `obligation_id uuid not null`
- `amount numeric(14, 2) not null`
- `paid_on date not null`
- `note text`
- `voided_at timestamptz`

Named constraints `ledger_payments_obligation_fkey `, `ledger_payments_amount_check `, `ledger_payments_date_check `, `ledger_payments_note_check`. Write via ledger_save_payment including logical void; checked against obligation and outstanding amount. All snapshot collections use owner scope and 500-row pages ordered by ID where supported. The ledger server loader independently pages by ID. See the policy notes below.

## Relationships and access

```mermaid
erDiagram
  ACCOUNTS ||--o{ TRANSACTIONS : holds
  CATEGORIES o|--o{ TRANSACTIONS : classifies
  SUBSCRIPTIONS ||--o{ SUBSCRIPTION_PAYMENTS : tracks
  BILLS ||--o{ BILL_PAYMENTS : tracks
  INSTALLMENT_PLANS ||--o{ INSTALLMENT_PAYMENTS : schedules
  TRANSACTIONS o|--o| INSTALLMENT_PAYMENTS : links
  ACCOUNTS o|--o{ INSTALLMENT_PAYMENTS : pays_from
  LEDGER_PEOPLE ||--o{ LEDGER_MEMBERS : joins
  LEDGER_GROUPS ||--o{ LEDGER_MEMBERS : contains
  LEDGER_MEMBERS ||--o{ LEDGER_MEMBER_RATES : rates
  LEDGER_MEMBERS ||--o{ LEDGER_MEMBER_SPANS : spans
  LEDGER_MEMBERS o|--o{ LEDGER_OBLIGATIONS : recurring
  LEDGER_PEOPLE ||--o{ LEDGER_OBLIGATIONS : owes
  LEDGER_EXPENSES o|--o{ LEDGER_OBLIGATIONS : shares
  LEDGER_OBLIGATIONS ||--o{ LEDGER_PAYMENTS : settles
```

Ledger group linkage on recurring dues is additionally guarded in SQL (group from member, consistent owner and currency). Subscription/bill/installment child rows use owner-matching composite joins and delete cascade on parent. Ledger members cascade from group, rates/spans from member, while references preserving financial history are restrict. Installment payment optional links to account/transaction are set-null FKs with guard/trigger semantics controlling changes.

The tracker and budget policies are user-scoped under authenticated RLS. Installment plan writes are row-scoped, installment payment writes go through authenticated definer RPCs. Ledger people/groups/members/rates/spans have authenticated owner read/write policies. Ledger expenses/obligations/payments expose authenticated owner reads and use definer writes with caller and linked-row checks. Categories additionally expose defaults to authenticated users and restrict owner changes. Repository cannot establish base policy coverage for accounts, transactions or profiles.

### Scheduled maintenance and paging

[Account Trash migration](../supabase/migrations/20261105034309_account_trash.sql#L90) enables pg_cron and schedules purge-trashed-accounts at minute 17 each hour. It deletes accounts at least ten days after deleted_at and the transactions FK cascades. The restore trigger uses statement_timestamp, disallows backdating and refuses restore at the cutoff. The verified repository contract is the scheduled job definition. Live job history and configuration remain unverified.

Online daily expense, subscription payment, bill payment, installment payment and ledger loaders page at 1,000 rows. Tracker parent lists and daily limit list use unpaginated PostgREST calls. Installment selection uses at most 150 recent candidates and up to 500 separately referenced IDs. The transaction history display reveals 40 visible records per step after in-memory filtering. Exact call sites appear in [source index](20_SOURCE_FILE_REFERENCE_INDEX.md#supabase-call-sites).

### Index inventory

- [20261105100000_monthly_budget.sql:75](../supabase/migrations/20261105100000_monthly_budget.sql#L75) · `create index if not exists transactions_user_expense_date_idx`.
- [20261105053208_transaction_time.sql:9](../supabase/migrations/20261105053208_transaction_time.sql#L9) · `create index if not exists transactions_account_history_idx`.
- [20261105045051_categories_feature.sql:63](../supabase/migrations/20261105045051_categories_feature.sql#L63) · `create unique index if not exists categories_default_name_type_unique`.
- [20261105045051_categories_feature.sql:67](../supabase/migrations/20261105045051_categories_feature.sql#L67) · `create unique index if not exists categories_user_name_type_unique`.
- [20261105034309_account_trash.sql:7](../supabase/migrations/20261105034309_account_trash.sql#L7) · `create index if not exists accounts_deleted_at_idx`.
- [20261105120000_reports_rollup.sql:45](../supabase/migrations/20261105120000_reports_rollup.sql#L45) · `create index if not exists transactions_user_date_idx`.
- [20261106180000_daily_budget.sql:49](../supabase/migrations/20261106180000_daily_budget.sql#L49) · `create index if not exists daily_budget_expenses_user_date_idx`.
- [20261108090000_subscriptions_tracker.sql:46](../supabase/migrations/20261108090000_subscriptions_tracker.sql#L46) · `create index subscriptions_user_next_idx`.
- [20261108090000_subscriptions_tracker.sql:47](../supabase/migrations/20261108090000_subscriptions_tracker.sql#L47) · `create index subscription_payments_user_idx`.
- [20261108090000_subscriptions_tracker.sql:48](../supabase/migrations/20261108090000_subscriptions_tracker.sql#L48) · `create index subscription_payments_subscription_due_idx`.
- [20261108090002_bills_tracker.sql:70](../supabase/migrations/20261108090002_bills_tracker.sql#L70) · `create index bills_user_due_idx`.
- [20261108090002_bills_tracker.sql:71](../supabase/migrations/20261108090002_bills_tracker.sql#L71) · `create index bills_user_category_idx`.
- [20261108090002_bills_tracker.sql:72](../supabase/migrations/20261108090002_bills_tracker.sql#L72) · `create index bill_payments_user_date_idx`.
- [20261108090002_bills_tracker.sql:73](../supabase/migrations/20261108090002_bills_tracker.sql#L73) · `create index bill_payments_bill_due_idx`.
- [20261108120000_installments_tracker.sql:265](../supabase/migrations/20261108120000_installments_tracker.sql#L265) · `create index installment_plans_user_lifecycle_idx`.
- [20261108120000_installments_tracker.sql:266](../supabase/migrations/20261108120000_installments_tracker.sql#L266) · `create index installment_payments_user_date_idx`.
- [20261108120000_installments_tracker.sql:267](../supabase/migrations/20261108120000_installments_tracker.sql#L267) · `create index installment_payments_plan_idx`.
- [20261108120000_installments_tracker.sql:268](../supabase/migrations/20261108120000_installments_tracker.sql#L268) · `create index installment_payments_account_idx`.
- [20261112090000_personal_ledger.sql:67](../supabase/migrations/20261112090000_personal_ledger.sql#L67) · `create unique index ledger_people_active_name_key`.
- [20261112090000_personal_ledger.sql:153](../supabase/migrations/20261112090000_personal_ledger.sql#L153) · `create unique index ledger_member_spans_open_key`.
- [20261112090000_personal_ledger.sql:219](../supabase/migrations/20261112090000_personal_ledger.sql#L219) · `create unique index ledger_obligations_period_key`.
- [20261112090000_personal_ledger.sql:222](../supabase/migrations/20261112090000_personal_ledger.sql#L222) · `create unique index ledger_obligations_share_key`.
- [20261112090000_personal_ledger.sql:224](../supabase/migrations/20261112090000_personal_ledger.sql#L224) · `create index ledger_obligations_user_person_idx`.
- [20261112090000_personal_ledger.sql:225](../supabase/migrations/20261112090000_personal_ledger.sql#L225) · `create index ledger_obligations_group_idx`.
- [20261112090000_personal_ledger.sql:226](../supabase/migrations/20261112090000_personal_ledger.sql#L226) · `create index ledger_obligations_expense_idx`.
- [20261112090000_personal_ledger.sql:248](../supabase/migrations/20261112090000_personal_ledger.sql#L248) · `create index ledger_payments_obligation_idx`.
- [20261112090000_personal_ledger.sql:249](../supabase/migrations/20261112090000_personal_ledger.sql#L249) · `create index ledger_payments_user_date_idx`.
