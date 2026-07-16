-- PWM V2 - Supabase Migration
-- Schema Batch 5: Negative Asset Balance Controls
--
-- Run after:
-- 001_initial_schema.sql
-- 002_transaction_posting.sql
-- 003_dues.sql
-- 004_scoped_asset_identity.sql
--
-- Rule:
-- - Negative Asset balances are blocked by default.
-- - A specific Asset may opt in through allow_negative_balance.
-- - Existing negative development records are preserved by enabling
--   the flag automatically during this migration.

begin;

-- =========================================================
-- 1. ASSET SETTING
-- =========================================================

alter table public.assets
  add column if not exists allow_negative_balance boolean
    not null default false;

comment on column public.assets.allow_negative_balance is
  'Allows this Asset to have a negative generated current_value. Use only for overdraft or credit-line accounts.';

-- Preserve existing development/test rows that are already negative.
-- A fresh production database has no rows, so all production Assets
-- will continue to default to false.
update public.assets
set allow_negative_balance = true
where current_value < 0
  and allow_negative_balance = false;

-- =========================================================
-- 2. INSERT VALIDATION
-- =========================================================
--
-- This replaces the existing insert trigger function.
-- It still forces current_value = opening_value and now also prevents
-- a disallowed negative opening balance.

create or replace function private.enforce_asset_opening_value()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.current_value := new.opening_value;

  if new.current_value < 0
     and not new.allow_negative_balance then
    raise exception
      'Asset "%" cannot start with a negative balance. Enable negative balance only for an overdraft or credit-line account.',
      new.asset_name
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

revoke all on function private.enforce_asset_opening_value()
from public, anon, authenticated;

-- =========================================================
-- 3. GENERATED BALANCE VALIDATION
-- =========================================================
--
-- Transaction posting recalculates assets.current_value.
-- This trigger runs inside the same PostgreSQL transaction.
-- If a restricted Asset would become negative, PostgreSQL raises an
-- error and rolls back the Transaction, Liability and Ledger changes.

create or replace function private.prevent_disallowed_negative_asset_balance()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.current_value < 0
     and not new.allow_negative_balance then
    raise exception
      'Insufficient balance in Asset "%". Available balance is %, but the posting would make it %.',
      new.asset_name,
      old.current_value,
      new.current_value
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists assets_prevent_negative_balance
on public.assets;

create trigger assets_prevent_negative_balance
before update of current_value, allow_negative_balance
on public.assets
for each row
execute function private.prevent_disallowed_negative_asset_balance();

revoke all on function private.prevent_disallowed_negative_asset_balance()
from public, anon, authenticated;

-- The authenticated app may edit only this additional master setting.
grant update (allow_negative_balance)
on table public.assets
to authenticated;

commit;
