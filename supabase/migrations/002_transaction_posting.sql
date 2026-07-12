-- PWM V2 - Supabase Migration
-- Schema Batch 2: Atomic Transaction Posting and Ledger Rebuild
-- Run this only after PWM V2 Schema Batch 1 has completed successfully.

begin;

-- =========================================================
-- 1. PRIVATE SCHEMA FOR INTERNAL DATABASE FUNCTIONS
-- =========================================================

create schema if not exists private;

revoke all on schema private from public;
revoke all on schema private from anon;
revoke all on schema private from authenticated;

-- =========================================================
-- 2. TRANSACTION POSTING SNAPSHOT COLUMNS
-- =========================================================
-- Catalog values remain normal text.
-- liability_effect is a fixed internal posting instruction captured
-- with each Transaction so historical postings remain reproducible.

alter table public.transactions
  add column if not exists liability_effect text not null default 'none';

alter table public.transactions
  add column if not exists liability_posting_amount numeric(20, 2)
    not null default 0;

alter table public.transactions
  drop constraint if exists transactions_liability_effect_check;

alter table public.transactions
  add constraint transactions_liability_effect_check
  check (liability_effect in ('none', 'increase', 'decrease'));

alter table public.transactions
  drop constraint if exists transactions_liability_posting_amount_check;

alter table public.transactions
  add constraint transactions_liability_posting_amount_check
  check (liability_posting_amount >= 0);

-- =========================================================
-- 3. MASTER-RECORD INSERT SAFETY
-- =========================================================

create or replace function private.enforce_asset_opening_value()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.current_value := new.opening_value;
  return new;
end;
$$;

drop trigger if exists assets_enforce_opening_value
on public.assets;

create trigger assets_enforce_opening_value
before insert on public.assets
for each row
execute function private.enforce_asset_opening_value();

create or replace function private.enforce_liability_opening_balance()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.current_balance := new.opening_balance;
  return new;
end;
$$;

drop trigger if exists liabilities_enforce_opening_balance
on public.liabilities;

create trigger liabilities_enforce_opening_balance
before insert on public.liabilities
for each row
execute function private.enforce_liability_opening_balance();

revoke all on function private.enforce_asset_opening_value()
from public, anon, authenticated;

revoke all on function private.enforce_liability_opening_balance()
from public, anon, authenticated;

-- =========================================================
-- 4. INTERNAL REPLAY / REBUILD FUNCTION
-- =========================================================
-- Database equivalent of PWM V1 replayTransactions().
-- Deleted Transactions remain visible in Ledger with status Deleted,
-- but they do not affect balances.

create or replace function private.rebuild_user_postings(
  p_user_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_user_id is null then
    raise exception 'User ID is required for posting rebuild.';
  end if;

  -- Recalculate Asset balances.
  with asset_movements as (
    select
      t.from_asset_id as asset_id,
      -t.amount as movement
    from public.transactions t
    where t.user_id = p_user_id
      and t.status = 'Active'
      and t.from_asset_id is not null

    union all

    select
      t.to_asset_id as asset_id,
      t.amount as movement
    from public.transactions t
    where t.user_id = p_user_id
      and t.status = 'Active'
      and t.to_asset_id is not null
  ),
  asset_totals as (
    select
      asset_id,
      sum(movement) as total_movement
    from asset_movements
    group by asset_id
  ),
  recalculated_assets as (
    select
      a.id,
      a.opening_value + coalesce(at.total_movement, 0) as new_current_value
    from public.assets a
    left join asset_totals at
      on at.asset_id = a.id
    where a.user_id = p_user_id
  )
  update public.assets a
  set current_value = ra.new_current_value
  from recalculated_assets ra
  where a.id = ra.id
    and a.user_id = p_user_id
    and a.current_value is distinct from ra.new_current_value;

  -- Recalculate Liability balances.
  with liability_movements as (
    select
      t.liability_id,
      case t.liability_effect
        when 'increase' then t.liability_posting_amount
        when 'decrease' then -t.liability_posting_amount
        else 0
      end as movement
    from public.transactions t
    where t.user_id = p_user_id
      and t.status = 'Active'
      and t.liability_id is not null
  ),
  liability_totals as (
    select
      liability_id,
      sum(movement) as total_movement
    from liability_movements
    group by liability_id
  ),
  recalculated_liabilities as (
    select
      l.id,
      l.opening_balance
        + coalesce(lt.total_movement, 0) as new_current_balance
    from public.liabilities l
    left join liability_totals lt
      on lt.liability_id = l.id
    where l.user_id = p_user_id
  )
  update public.liabilities l
  set current_balance = rl.new_current_balance
  from recalculated_liabilities rl
  where l.id = rl.id
    and l.user_id = p_user_id
    and l.current_balance is distinct from rl.new_current_balance;

  -- Rebuild generated Ledger entries.
  delete from public.ledger_entries
  where user_id = p_user_id;

  with ledger_source as (
    -- From Asset: value leaves the Asset.
    select
      t.user_id,
      t.id as transaction_id,
      a.id as asset_id,
      t.transaction_date as entry_date,
      a.asset_group,
      a.asset_type,
      a.asset_name,
      coalesce(
        nullif(pg_catalog.btrim(t.remarks), ''),
        t.transaction_type || ' - ' || t.category
      ) as narration,
      t.amount as debit,
      0::numeric as credit,
      case
        when t.status = 'Active' then -t.amount
        else 0
      end as running_movement,
      case
        when t.status = 'Deleted' then 'Deleted'
        when t.created_at <> t.updated_at then 'Edited'
        else 'Created'
      end as ledger_status,
      t.created_at as transaction_created_at,
      t.updated_at as transaction_updated_at,
      t.deleted_at as transaction_deleted_at,
      a.opening_value,
      0 as side_order
    from public.transactions t
    join public.assets a
      on a.user_id = t.user_id
     and a.id = t.from_asset_id
    where t.user_id = p_user_id
      and t.from_asset_id is not null

    union all

    -- To Asset: value enters the Asset.
    select
      t.user_id,
      t.id as transaction_id,
      a.id as asset_id,
      t.transaction_date as entry_date,
      a.asset_group,
      a.asset_type,
      a.asset_name,
      coalesce(
        nullif(pg_catalog.btrim(t.remarks), ''),
        t.transaction_type || ' - ' || t.category
      ) as narration,
      0::numeric as debit,
      t.amount as credit,
      case
        when t.status = 'Active' then t.amount
        else 0
      end as running_movement,
      case
        when t.status = 'Deleted' then 'Deleted'
        when t.created_at <> t.updated_at then 'Edited'
        else 'Created'
      end as ledger_status,
      t.created_at as transaction_created_at,
      t.updated_at as transaction_updated_at,
      t.deleted_at as transaction_deleted_at,
      a.opening_value,
      1 as side_order
    from public.transactions t
    join public.assets a
      on a.user_id = t.user_id
     and a.id = t.to_asset_id
    where t.user_id = p_user_id
      and t.to_asset_id is not null
  ),
  ledger_calculated as (
    select
      ls.*,
      ls.opening_value
        + sum(ls.running_movement) over (
            partition by ls.asset_id
            order by
              ls.entry_date,
              ls.transaction_created_at,
              ls.side_order,
              ls.transaction_id
            rows between unbounded preceding and current row
          ) as running_balance
    from ledger_source ls
  )
  insert into public.ledger_entries (
    id,
    user_id,
    transaction_id,
    asset_id,
    entry_date,
    asset_group,
    asset_type,
    asset_name,
    narration,
    debit,
    credit,
    balance,
    status,
    created_at,
    updated_at,
    deleted_at
  )
  select
    gen_random_uuid(),
    lc.user_id,
    lc.transaction_id,
    lc.asset_id,
    lc.entry_date,
    lc.asset_group,
    lc.asset_type,
    lc.asset_name,
    lc.narration,
    lc.debit,
    lc.credit,
    lc.running_balance,
    lc.ledger_status,
    lc.transaction_created_at,
    lc.transaction_updated_at,
    lc.transaction_deleted_at
  from ledger_calculated lc;
end;
$$;

revoke all on function private.rebuild_user_postings(uuid)
from public, anon, authenticated;

-- =========================================================
-- 5. SAVE / EDIT TRANSACTION RPC
-- =========================================================
-- The app will call this using supabase.rpc().
-- SECURITY DEFINER is required because generated balances and Ledger rows
-- are not directly writable by the browser. Ownership is checked with auth.uid().

create or replace function public.save_pwm_transaction(
  p_transaction_date date,
  p_module text,
  p_business_type text,
  p_investment_type text,
  p_liability_type text,
  p_category text,
  p_transaction_type text,
  p_from_asset_id uuid,
  p_to_asset_id uuid,
  p_liability_id uuid,
  p_amount numeric,
  p_principal_amount numeric,
  p_interest_amount numeric,
  p_remarks text,
  p_liability_effect text,
  p_liability_posting_amount numeric,
  p_transaction_id uuid default null
)
returns public.transactions
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_from_asset public.assets%rowtype;
  v_to_asset public.assets%rowtype;
  v_liability public.liabilities%rowtype;
  v_transaction public.transactions%rowtype;
begin
  if v_user_id is null then
    raise exception 'You must be logged in to save a Transaction.';
  end if;

  if p_transaction_date is null then
    raise exception 'Transaction date is required.';
  end if;

  if p_module not in (
    'Personal',
    'Business',
    'Investment',
    'Liability',
    'Other'
  ) then
    raise exception 'Invalid Transaction module.';
  end if;

  if nullif(pg_catalog.btrim(p_category), '') is null then
    raise exception 'Transaction category is required.';
  end if;

  if nullif(pg_catalog.btrim(p_transaction_type), '') is null then
    raise exception 'Transaction type is required.';
  end if;

  if coalesce(p_amount, 0) <= 0 then
    raise exception 'Transaction amount must be greater than zero.';
  end if;

  if coalesce(p_principal_amount, 0) < 0 then
    raise exception 'Principal amount cannot be negative.';
  end if;

  if coalesce(p_interest_amount, 0) < 0 then
    raise exception 'Interest amount cannot be negative.';
  end if;

  if (
    coalesce(p_principal_amount, 0) > 0
    or coalesce(p_interest_amount, 0) > 0
  )
  and (
    coalesce(p_principal_amount, 0)
      + coalesce(p_interest_amount, 0)
      <> p_amount
  ) then
    raise exception 'Principal plus Interest must equal the Transaction amount.';
  end if;

  if p_from_asset_id is not null
     and p_to_asset_id is not null
     and p_from_asset_id = p_to_asset_id then
    raise exception 'From Asset and To Asset cannot be the same.';
  end if;

  if p_liability_effect not in ('none', 'increase', 'decrease') then
    raise exception 'Invalid Liability posting effect.';
  end if;

  if p_liability_effect = 'none'
     and coalesce(p_liability_posting_amount, 0) <> 0 then
    raise exception
      'Liability posting amount must be zero when the effect is none.';
  end if;

  if p_liability_effect = 'increase'
     and coalesce(p_liability_posting_amount, 0) <> p_amount then
    raise exception
      'A Liability increase must use the full Transaction amount.';
  end if;

  if p_liability_effect = 'decrease'
     and (
       coalesce(p_liability_posting_amount, 0) <= 0
       or p_liability_posting_amount > p_amount
     ) then
    raise exception
      'A Liability decrease must be greater than zero and cannot exceed the Transaction amount.';
  end if;

  if p_from_asset_id is not null then
    select *
    into v_from_asset
    from public.assets a
    where a.id = p_from_asset_id
      and a.user_id = v_user_id
      and a.status = 'Active';

    if not found then
      raise exception 'Invalid or inactive From Asset.';
    end if;
  end if;

  if p_to_asset_id is not null then
    select *
    into v_to_asset
    from public.assets a
    where a.id = p_to_asset_id
      and a.user_id = v_user_id
      and a.status = 'Active';

    if not found then
      raise exception 'Invalid or inactive To Asset.';
    end if;
  end if;

  if p_liability_id is not null then
    select *
    into v_liability
    from public.liabilities l
    where l.id = p_liability_id
      and l.user_id = v_user_id
      and l.status = 'Active';

    if not found then
      raise exception 'Invalid or inactive Liability.';
    end if;

    if nullif(pg_catalog.btrim(p_liability_type), '') is not null
       and v_liability.liability_type <> p_liability_type then
      raise exception 'Selected Liability does not match the Liability type.';
    end if;
  end if;

  if p_module = 'Liability' and p_liability_id is null then
    raise exception 'A Liability must be selected for a Liability Transaction.';
  end if;

  if p_liability_effect <> 'none' and p_liability_id is null then
    raise exception 'A Liability is required for this posting effect.';
  end if;

  if p_transaction_id is null then
    insert into public.transactions (
      user_id,
      transaction_date,
      module,
      business_type,
      investment_type,
      liability_type,
      category,
      transaction_type,
      liability_id,
      liability_name,
      from_asset_id,
      from_asset_name,
      to_asset_id,
      to_asset_name,
      amount,
      principal_amount,
      interest_amount,
      liability_effect,
      liability_posting_amount,
      remarks,
      status,
      deleted_at
    )
    values (
      v_user_id,
      p_transaction_date,
      p_module,
      nullif(pg_catalog.btrim(p_business_type), ''),
      nullif(pg_catalog.btrim(p_investment_type), ''),
      nullif(pg_catalog.btrim(p_liability_type), ''),
      pg_catalog.btrim(p_category),
      pg_catalog.btrim(p_transaction_type),
      p_liability_id,
      case when p_liability_id is null then null else v_liability.liability_name end,
      p_from_asset_id,
      case when p_from_asset_id is null then null else v_from_asset.asset_name end,
      p_to_asset_id,
      case when p_to_asset_id is null then null else v_to_asset.asset_name end,
      p_amount,
      coalesce(p_principal_amount, 0),
      coalesce(p_interest_amount, 0),
      p_liability_effect,
      coalesce(p_liability_posting_amount, 0),
      nullif(pg_catalog.btrim(p_remarks), ''),
      'Active',
      null
    )
    returning *
    into v_transaction;
  else
    update public.transactions t
    set
      transaction_date = p_transaction_date,
      module = p_module,
      business_type = nullif(pg_catalog.btrim(p_business_type), ''),
      investment_type = nullif(pg_catalog.btrim(p_investment_type), ''),
      liability_type = nullif(pg_catalog.btrim(p_liability_type), ''),
      category = pg_catalog.btrim(p_category),
      transaction_type = pg_catalog.btrim(p_transaction_type),
      liability_id = p_liability_id,
      liability_name = case when p_liability_id is null then null else v_liability.liability_name end,
      from_asset_id = p_from_asset_id,
      from_asset_name = case when p_from_asset_id is null then null else v_from_asset.asset_name end,
      to_asset_id = p_to_asset_id,
      to_asset_name = case when p_to_asset_id is null then null else v_to_asset.asset_name end,
      amount = p_amount,
      principal_amount = coalesce(p_principal_amount, 0),
      interest_amount = coalesce(p_interest_amount, 0),
      liability_effect = p_liability_effect,
      liability_posting_amount = coalesce(p_liability_posting_amount, 0),
      remarks = nullif(pg_catalog.btrim(p_remarks), ''),
      status = 'Active',
      deleted_at = null
    where t.id = p_transaction_id
      and t.user_id = v_user_id
      and t.status = 'Active'
    returning *
    into v_transaction;

    if not found then
      raise exception
        'Transaction not found, already deleted, or not owned by the logged-in user.';
    end if;
  end if;

  perform private.rebuild_user_postings(v_user_id);

  return v_transaction;
end;
$$;

-- =========================================================
-- 6. SOFT-DELETE TRANSACTION RPC
-- =========================================================

create or replace function public.soft_delete_pwm_transaction(
  p_transaction_id uuid
)
returns public.transactions
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_transaction public.transactions%rowtype;
begin
  if v_user_id is null then
    raise exception 'You must be logged in to delete a Transaction.';
  end if;

  if p_transaction_id is null then
    raise exception 'Transaction ID is required.';
  end if;

  update public.transactions t
  set
    status = 'Deleted',
    deleted_at = now()
  where t.id = p_transaction_id
    and t.user_id = v_user_id
    and t.status = 'Active'
  returning *
  into v_transaction;

  if not found then
    raise exception
      'Transaction not found, already deleted, or not owned by the logged-in user.';
  end if;

  perform private.rebuild_user_postings(v_user_id);

  return v_transaction;
end;
$$;

-- =========================================================
-- 7. DIRECT-WRITE RESTRICTIONS
-- =========================================================

revoke insert, update, delete
on table public.transactions
from authenticated;

revoke insert, update, delete
on table public.ledger_entries
from authenticated;

grant select
on table public.transactions,
         public.ledger_entries
to authenticated;

-- Prevent direct browser changes to generated balances while retaining
-- the specific master-edit fields used by the Asset and Liability repositories.

revoke update
on table public.assets
from authenticated;

grant update (
  asset_name,
  remarks,
  status,
  deleted_at
)
on table public.assets
to authenticated;

revoke update
on table public.liabilities
from authenticated;

grant update (
  liability_name,
  lender_name,
  interest_rate,
  emi_amount,
  due_date,
  remarks,
  status,
  deleted_at
)
on table public.liabilities
to authenticated;

-- =========================================================
-- 8. FUNCTION EXECUTION PERMISSIONS
-- =========================================================

revoke all on function public.save_pwm_transaction(
  date,
  text,
  text,
  text,
  text,
  text,
  text,
  uuid,
  uuid,
  uuid,
  numeric,
  numeric,
  numeric,
  text,
  text,
  numeric,
  uuid
) from public, anon;

grant execute on function public.save_pwm_transaction(
  date,
  text,
  text,
  text,
  text,
  text,
  text,
  uuid,
  uuid,
  uuid,
  numeric,
  numeric,
  numeric,
  text,
  text,
  numeric,
  uuid
) to authenticated;

revoke all on function public.soft_delete_pwm_transaction(uuid)
from public, anon;

grant execute on function public.soft_delete_pwm_transaction(uuid)
to authenticated;

commit;
