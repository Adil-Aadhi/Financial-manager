begin;

-- Monthly limit history. public.monthly_budgets keeps holding the one current limit (the Home
-- card and its edit button are unchanged); this table remembers which limit applied from which
-- month, so past months can be compared with the limit they really had.
--
--   limit(month) = amount of the latest row whose effective_month <= month
--
-- amount is null when the budget was removed: no limit from that month on. A month before the
-- first row has no saved limit. Spending is never stored here; it always comes from transactions.
create table if not exists public.monthly_budget_limits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  effective_month date not null,
  amount numeric(14, 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint monthly_budget_limits_user_month_key unique (user_id, effective_month),
  constraint monthly_budget_limits_amount_check
    check (amount is null or (amount > 0 and amount <= 999999999999.99)),
  constraint monthly_budget_limits_month_check
    check (
      extract(day from effective_month) = 1
      and effective_month >= date '2000-01-01'
      and effective_month <= date '2100-12-01'
    )
);

-- updated_at is written by the app (the device's edit time, used for last-write-wins during
-- offline sync), so there is deliberately no trigger overwriting it.

-- Row level security: each user can only see and change their own rows. Rows are never deleted
-- by the app (removing a limit stores a null amount), so there is no delete policy.
alter table public.monthly_budget_limits enable row level security;

drop policy if exists "Users can view own monthly budget limits" on public.monthly_budget_limits;
drop policy if exists "Users can create own monthly budget limits" on public.monthly_budget_limits;
drop policy if exists "Users can update own monthly budget limits" on public.monthly_budget_limits;

create policy "Users can view own monthly budget limits"
on public.monthly_budget_limits
for select
to authenticated
using (user_id = (select auth.uid()));

create policy "Users can create own monthly budget limits"
on public.monthly_budget_limits
for insert
to authenticated
with check (user_id = (select auth.uid()));

create policy "Users can update own monthly budget limits"
on public.monthly_budget_limits
for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

revoke all privileges on table public.monthly_budget_limits from anon, authenticated;
grant select, insert, update on table public.monthly_budget_limits to authenticated;

-- Every change to the current limit is remembered for the current month in India. Doing this in
-- the database means no app version can change the limit without its month being recorded.
create or replace function public.record_monthly_budget_limit()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_user_id uuid;
  v_amount numeric(14, 2);
begin
  if tg_op = 'DELETE' then
    -- When a whole user is deleted this row goes with it: there is nothing to remember, and a
    -- new history row would block the deletion.
    if (select auth.uid()) is distinct from old.user_id then
      return null;
    end if;
    v_user_id := old.user_id;
    v_amount := null;
  else
    if tg_op = 'UPDATE' and new.amount = old.amount then
      return null;
    end if;
    v_user_id := new.user_id;
    v_amount := new.amount;
  end if;

  insert into public.monthly_budget_limits as history (user_id, effective_month, amount)
  values (
    v_user_id,
    pg_catalog.date_trunc('month', pg_catalog.now() at time zone 'Asia/Kolkata')::date,
    v_amount
  )
  on conflict (user_id, effective_month)
  do update set amount = excluded.amount, updated_at = pg_catalog.now();

  return null;
end;
$function$;

revoke all on function public.record_monthly_budget_limit() from public, anon;

drop trigger if exists record_monthly_budget_limit on public.monthly_budgets;

create trigger record_monthly_budget_limit
after insert or update or delete on public.monthly_budgets
for each row
execute function public.record_monthly_budget_limit();

-- Start the history from what is known: each current limit, from the month it was last saved.
insert into public.monthly_budget_limits (user_id, effective_month, amount, created_at, updated_at)
select
  budget.user_id,
  pg_catalog.date_trunc('month', budget.updated_at at time zone 'Asia/Kolkata')::date,
  budget.amount,
  budget.updated_at,
  budget.updated_at
from public.monthly_budgets budget
on conflict (user_id, effective_month) do nothing;

commit;
