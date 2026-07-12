-- PWM V2 - Supabase Migration
-- Schema Batch 1
-- Run once in a fresh Supabase project using the SQL Editor.

begin;

-- =========================================================
-- 1. TABLES
-- =========================================================

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  mobile_number text,
  avatar_url text,
  status text not null default 'Active'
    constraint profiles_status_check
    check (status in ('Active', 'Inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references public.profiles(id) on delete cascade,

  asset_group text not null,
  asset_type text not null,
  asset_name text not null,

  opening_date date not null default current_date,
  opening_value numeric(20, 2) not null default 0,
  current_value numeric(20, 2) not null default 0,

  remarks text,
  status text not null default 'Active'
    constraint assets_status_check
    check (status in ('Active', 'Closed')),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,

  constraint assets_user_id_id_unique unique (user_id, id)
);

create table public.liabilities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references public.profiles(id) on delete cascade,

  liability_group text not null,
  liability_type text not null,
  liability_name text not null,
  lender_name text,

  opening_date date not null default current_date,
  opening_balance numeric(20, 2) not null default 0,
  current_balance numeric(20, 2) not null default 0,
  interest_rate numeric(9, 4) not null default 0,
  emi_amount numeric(20, 2) not null default 0,
  due_date date,

  remarks text,
  status text not null default 'Active'
    constraint liabilities_status_check
    check (status in ('Active', 'Closed')),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,

  constraint liabilities_user_id_id_unique unique (user_id, id)
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references public.profiles(id) on delete cascade,

  transaction_date date not null default current_date,

  module text not null
    constraint transactions_module_check
    check (module in ('Personal', 'Business', 'Investment', 'Liability', 'Other')),

  business_type text,
  investment_type text,
  liability_type text,
  category text not null,
  transaction_type text not null,

  liability_id uuid,
  liability_name text,

  from_asset_id uuid,
  from_asset_name text,

  to_asset_id uuid,
  to_asset_name text,

  amount numeric(20, 2) not null default 0,
  principal_amount numeric(20, 2) not null default 0,
  interest_amount numeric(20, 2) not null default 0,

  remarks text,
  status text not null default 'Active'
    constraint transactions_status_check
    check (status in ('Active', 'Deleted')),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,

  constraint transactions_user_id_id_unique unique (user_id, id),

  constraint transactions_liability_owner_fk
    foreign key (user_id, liability_id)
    references public.liabilities(user_id, id)
    on delete restrict,

  constraint transactions_from_asset_owner_fk
    foreign key (user_id, from_asset_id)
    references public.assets(user_id, id)
    on delete restrict,

  constraint transactions_to_asset_owner_fk
    foreign key (user_id, to_asset_id)
    references public.assets(user_id, id)
    on delete restrict
);

create table public.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references public.profiles(id) on delete cascade,

  transaction_id uuid not null,
  asset_id uuid,

  entry_date date not null,
  asset_group text,
  asset_type text,
  asset_name text not null,
  narration text,

  debit numeric(20, 2) not null default 0,
  credit numeric(20, 2) not null default 0,
  balance numeric(20, 2) not null default 0,

  status text not null default 'Created'
    constraint ledger_entries_status_check
    check (status in ('Created', 'Edited', 'Deleted')),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,

  constraint ledger_entries_transaction_owner_fk
    foreign key (user_id, transaction_id)
    references public.transactions(user_id, id)
    on delete cascade,

  constraint ledger_entries_asset_owner_fk
    foreign key (user_id, asset_id)
    references public.assets(user_id, id)
    on delete restrict
);

create table public.dues (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references public.profiles(id) on delete cascade,

  due_type text not null
    constraint dues_due_type_check
    check (due_type in ('Receivable', 'Payable')),

  module text not null
    constraint dues_module_check
    check (module in ('Personal', 'Business', 'Investment', 'Liability', 'Other')),

  linked_asset_id uuid,
  linked_asset_name text,

  linked_liability_id uuid,
  linked_liability_name text,

  party_name text,
  title text not null,

  amount_type text not null default 'Fixed'
    constraint dues_amount_type_check
    check (amount_type in ('Fixed', 'Percentage')),

  amount numeric(20, 2) not null default 0,
  percentage numeric(9, 4) not null default 0,
  base_amount numeric(20, 2) not null default 0,

  frequency text not null default 'One Time'
    constraint dues_frequency_check
    check (frequency in ('One Time', 'Monthly', 'Quarterly', 'Yearly')),

  due_day smallint,
  due_date date not null,
  start_date date not null,
  end_date date,
  reminder_days_before integer not null default 5,

  status text not null default 'Active'
    constraint dues_status_check
    check (status in ('Active', 'Closed')),

  -- Stored as YYYY-MM during the V1-to-V2 migration.
  last_generated_month text,
  last_settled_due_date date,
  last_settlement_transaction_id uuid,

  remarks text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,

  constraint dues_linked_asset_owner_fk
    foreign key (user_id, linked_asset_id)
    references public.assets(user_id, id)
    on delete restrict,

  constraint dues_linked_liability_owner_fk
    foreign key (user_id, linked_liability_id)
    references public.liabilities(user_id, id)
    on delete restrict,

  constraint dues_settlement_transaction_owner_fk
    foreign key (user_id, last_settlement_transaction_id)
    references public.transactions(user_id, id)
    on delete restrict
);

-- =========================================================
-- 2. INDEXES
-- =========================================================

create index profiles_email_idx
  on public.profiles (lower(email))
  where email is not null;

create unique index assets_user_asset_name_uidx
  on public.assets (user_id, lower(asset_name));

create index assets_user_status_idx
  on public.assets (user_id, status);

create index assets_user_group_type_idx
  on public.assets (user_id, asset_group, asset_type);

create unique index liabilities_user_liability_name_uidx
  on public.liabilities (user_id, lower(liability_name));

create index liabilities_user_status_idx
  on public.liabilities (user_id, status);

create index liabilities_user_type_idx
  on public.liabilities (user_id, liability_type);

create index liabilities_user_due_date_idx
  on public.liabilities (user_id, due_date)
  where due_date is not null;

create index transactions_user_date_idx
  on public.transactions (user_id, transaction_date desc, created_at desc);

create index transactions_user_module_idx
  on public.transactions (user_id, module);

create index transactions_user_status_idx
  on public.transactions (user_id, status);

create index transactions_from_asset_idx
  on public.transactions (user_id, from_asset_id)
  where from_asset_id is not null;

create index transactions_to_asset_idx
  on public.transactions (user_id, to_asset_id)
  where to_asset_id is not null;

create index transactions_liability_idx
  on public.transactions (user_id, liability_id)
  where liability_id is not null;

create index ledger_entries_transaction_idx
  on public.ledger_entries (user_id, transaction_id);

create index ledger_entries_asset_date_idx
  on public.ledger_entries (user_id, asset_id, entry_date desc)
  where asset_id is not null;

create index ledger_entries_user_date_idx
  on public.ledger_entries (user_id, entry_date desc);

create index dues_user_status_due_date_idx
  on public.dues (user_id, status, due_date);

create index dues_linked_asset_idx
  on public.dues (user_id, linked_asset_id)
  where linked_asset_id is not null;

create index dues_linked_liability_idx
  on public.dues (user_id, linked_liability_id)
  where linked_liability_id is not null;

create index dues_settlement_transaction_idx
  on public.dues (user_id, last_settlement_transaction_id)
  where last_settlement_transaction_id is not null;

-- =========================================================
-- 3. UPDATED_AT TRIGGER
-- =========================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger assets_set_updated_at
before update on public.assets
for each row execute function public.set_updated_at();

create trigger liabilities_set_updated_at
before update on public.liabilities
for each row execute function public.set_updated_at();

create trigger transactions_set_updated_at
before update on public.transactions
for each row execute function public.set_updated_at();

create trigger ledger_entries_set_updated_at
before update on public.ledger_entries
for each row execute function public.set_updated_at();

create trigger dues_set_updated_at
before update on public.dues
for each row execute function public.set_updated_at();

-- =========================================================
-- 4. PROFILE CREATION FROM SUPABASE AUTH
-- =========================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (
    id,
    full_name,
    email
  )
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name'
    ),
    new.email
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Backfill profiles if Auth users already exist before this script is run.
insert into public.profiles (id, full_name, email)
select
  id,
  coalesce(
    raw_user_meta_data ->> 'full_name',
    raw_user_meta_data ->> 'name'
  ),
  email
from auth.users
on conflict (id) do nothing;

-- =========================================================
-- 5. ROW LEVEL SECURITY
-- =========================================================

alter table public.profiles enable row level security;
alter table public.assets enable row level security;
alter table public.liabilities enable row level security;
alter table public.transactions enable row level security;
alter table public.ledger_entries enable row level security;
alter table public.dues enable row level security;

-- Profiles: authenticated users can read/create/update only their own profile.
-- No authenticated DELETE policy is intentionally provided.
create policy profiles_select_own
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);

create policy profiles_insert_own
on public.profiles
for insert
to authenticated
with check ((select auth.uid()) = id);

create policy profiles_update_own
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

-- Assets
create policy assets_select_own
on public.assets
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy assets_insert_own
on public.assets
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy assets_update_own
on public.assets
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- Liabilities
create policy liabilities_select_own
on public.liabilities
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy liabilities_insert_own
on public.liabilities
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy liabilities_update_own
on public.liabilities
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- Transactions
create policy transactions_select_own
on public.transactions
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy transactions_insert_own
on public.transactions
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy transactions_update_own
on public.transactions
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- Ledger entries
create policy ledger_entries_select_own
on public.ledger_entries
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy ledger_entries_insert_own
on public.ledger_entries
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy ledger_entries_update_own
on public.ledger_entries
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- Dues
create policy dues_select_own
on public.dues
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy dues_insert_own
on public.dues
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy dues_update_own
on public.dues
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- =========================================================
-- 6. ROLE PRIVILEGES
-- =========================================================

revoke all on table public.profiles from anon;
revoke all on table public.assets from anon;
revoke all on table public.liabilities from anon;
revoke all on table public.transactions from anon;
revoke all on table public.ledger_entries from anon;
revoke all on table public.dues from anon;

grant select, insert, update on table public.profiles to authenticated;

-- Hard DELETE is intentionally not granted. V1/V2 history is retained by
-- updating status/deleted_at instead of physically deleting rows.
grant select, insert, update
on table public.assets,
         public.liabilities,
         public.transactions,
         public.ledger_entries,
         public.dues
to authenticated;

grant all
on table public.profiles,
         public.assets,
         public.liabilities,
         public.transactions,
         public.ledger_entries,
         public.dues
to service_role;

commit;
