-- PWM V2 - Supabase Migration
-- Schema Batch 3: Dues CRUD and Atomic Due Settlement
--
-- Run after:
-- 001_initial_schema.sql
-- 002_transaction_posting.sql

begin;

create or replace function public.save_pwm_due(
  p_due_type text,
  p_module text,
  p_linked_asset_id uuid,
  p_linked_liability_id uuid,
  p_party_name text,
  p_title text,
  p_amount_type text,
  p_amount numeric,
  p_percentage numeric,
  p_base_amount numeric,
  p_frequency text,
  p_due_date date,
  p_end_date date,
  p_reminder_days_before integer,
  p_remarks text,
  p_last_generated_month text,
  p_due_id uuid default null
)
returns public.dues
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_asset public.assets%rowtype;
  v_liability public.liabilities%rowtype;
  v_due public.dues%rowtype;
  v_due_day smallint;
  v_linked_asset_name text;
  v_linked_liability_name text;
begin
  if v_user_id is null then
    raise exception 'You must be logged in to save a Due.';
  end if;

  if p_due_type not in ('Receivable', 'Payable') then
    raise exception 'Invalid Due type.';
  end if;

  if p_module not in ('Personal', 'Business', 'Investment', 'Liability', 'Other') then
    raise exception 'Invalid Due module.';
  end if;

  if nullif(pg_catalog.btrim(p_title), '') is null then
    raise exception 'Due title is required.';
  end if;

  if nullif(pg_catalog.btrim(p_party_name), '') is null then
    raise exception 'Party name is required.';
  end if;

  if p_amount_type not in ('Fixed', 'Percentage') then
    raise exception 'Invalid Due amount type.';
  end if;

  if p_frequency not in ('One Time', 'Monthly', 'Quarterly', 'Yearly') then
    raise exception 'Invalid Due frequency.';
  end if;

  if p_due_date is null then
    raise exception 'Due date is required.';
  end if;

  if coalesce(p_reminder_days_before, 0) < 0 then
    raise exception 'Reminder days cannot be negative.';
  end if;

  if p_amount_type = 'Fixed' and coalesce(p_amount, 0) <= 0 then
    raise exception 'Due amount must be greater than zero.';
  end if;

  if p_amount_type = 'Percentage'
     and (coalesce(p_base_amount, 0) <= 0 or coalesce(p_percentage, 0) <= 0) then
    raise exception 'Base amount and percentage must be greater than zero.';
  end if;

  if p_frequency <> 'One Time'
     and p_end_date is not null
     and p_end_date < p_due_date then
    raise exception 'End date cannot be before Due date.';
  end if;

  if p_linked_asset_id is not null then
    select *
    into v_asset
    from public.assets a
    where a.id = p_linked_asset_id
      and a.user_id = v_user_id
      and a.status = 'Active';

    if not found then
      raise exception 'Invalid or inactive linked Asset.';
    end if;

    if p_module <> 'Liability'
       and v_asset.asset_group <> p_module then
      raise exception 'Linked Asset does not belong to the selected Due module.';
    end if;

    v_linked_asset_name := v_asset.asset_name;
  end if;

  if p_linked_liability_id is not null then
    select *
    into v_liability
    from public.liabilities l
    where l.id = p_linked_liability_id
      and l.user_id = v_user_id
      and l.status = 'Active';

    if not found then
      raise exception 'Invalid or inactive linked Liability.';
    end if;

    v_linked_liability_name := v_liability.liability_name;
  end if;

  if p_module = 'Liability' and p_linked_liability_id is null then
    raise exception 'Linked Liability is required.';
  end if;

  if p_module <> 'Liability'
     and p_due_type = 'Receivable'
     and p_linked_asset_id is null then
    raise exception 'Linked Asset is required for a Receivable Due.';
  end if;

  v_due_day := extract(day from p_due_date)::smallint;

  if p_due_id is null then
    insert into public.dues (
      user_id,
      due_type,
      module,
      linked_asset_id,
      linked_asset_name,
      linked_liability_id,
      linked_liability_name,
      party_name,
      title,
      amount_type,
      amount,
      percentage,
      base_amount,
      frequency,
      due_day,
      due_date,
      start_date,
      end_date,
      reminder_days_before,
      status,
      last_generated_month,
      remarks,
      deleted_at
    )
    values (
      v_user_id,
      p_due_type,
      p_module,
      p_linked_asset_id,
      v_linked_asset_name,
      p_linked_liability_id,
      v_linked_liability_name,
      pg_catalog.btrim(p_party_name),
      pg_catalog.btrim(p_title),
      p_amount_type,
      case when p_amount_type = 'Fixed' then coalesce(p_amount, 0) else 0 end,
      case when p_amount_type = 'Percentage' then coalesce(p_percentage, 0) else 0 end,
      case when p_amount_type = 'Percentage' then coalesce(p_base_amount, 0) else 0 end,
      p_frequency,
      v_due_day,
      p_due_date,
      p_due_date,
      case when p_frequency = 'One Time' then null else p_end_date end,
      coalesce(p_reminder_days_before, 5),
      'Active',
      nullif(pg_catalog.btrim(p_last_generated_month), ''),
      nullif(pg_catalog.btrim(p_remarks), ''),
      null
    )
    returning *
    into v_due;
  else
    update public.dues d
    set
      due_type = p_due_type,
      module = p_module,
      linked_asset_id = p_linked_asset_id,
      linked_asset_name = v_linked_asset_name,
      linked_liability_id = p_linked_liability_id,
      linked_liability_name = v_linked_liability_name,
      party_name = pg_catalog.btrim(p_party_name),
      title = pg_catalog.btrim(p_title),
      amount_type = p_amount_type,
      amount = case when p_amount_type = 'Fixed' then coalesce(p_amount, 0) else 0 end,
      percentage = case when p_amount_type = 'Percentage' then coalesce(p_percentage, 0) else 0 end,
      base_amount = case when p_amount_type = 'Percentage' then coalesce(p_base_amount, 0) else 0 end,
      frequency = p_frequency,
      due_day = v_due_day,
      due_date = p_due_date,
      start_date = p_due_date,
      end_date = case when p_frequency = 'One Time' then null else p_end_date end,
      reminder_days_before = coalesce(p_reminder_days_before, 5),
      last_generated_month = nullif(pg_catalog.btrim(p_last_generated_month), ''),
      remarks = nullif(pg_catalog.btrim(p_remarks), ''),
      status = 'Active',
      deleted_at = null
    where d.id = p_due_id
      and d.user_id = v_user_id
      and d.status = 'Active'
    returning *
    into v_due;

    if not found then
      raise exception 'Due not found, already closed, or not owned by the logged-in user.';
    end if;
  end if;

  return v_due;
end;
$$;

create or replace function public.close_pwm_due(
  p_due_id uuid
)
returns public.dues
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_due public.dues%rowtype;
begin
  if v_user_id is null then
    raise exception 'You must be logged in to close a Due.';
  end if;

  if p_due_id is null then
    raise exception 'Due ID is required.';
  end if;

  update public.dues d
  set
    status = 'Closed',
    deleted_at = now()
  where d.id = p_due_id
    and d.user_id = v_user_id
    and d.status = 'Active'
  returning *
  into v_due;

  if not found then
    raise exception 'Due not found, already closed, or not owned by the logged-in user.';
  end if;

  return v_due;
end;
$$;

create or replace function public.settle_pwm_due(
  p_due_id uuid,
  p_next_due_date date,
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
  p_liability_posting_amount numeric
)
returns public.dues
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_due public.dues%rowtype;
  v_transaction public.transactions%rowtype;
begin
  if v_user_id is null then
    raise exception 'You must be logged in to settle a Due.';
  end if;

  if p_due_id is null then
    raise exception 'Due ID is required.';
  end if;

  select *
  into v_due
  from public.dues d
  where d.id = p_due_id
    and d.user_id = v_user_id
    and d.status = 'Active'
  for update;

  if not found then
    raise exception 'Due not found, already closed, or not owned by the logged-in user.';
  end if;

  if v_due.frequency <> 'One Time' then
    if p_next_due_date is null then
      raise exception 'Next Due date is required for a recurring Due.';
    end if;

    if p_next_due_date <= v_due.due_date then
      raise exception 'Next Due date must be after the current Due date.';
    end if;
  end if;

  select *
  into v_transaction
  from public.save_pwm_transaction(
    p_transaction_date,
    p_module,
    p_business_type,
    p_investment_type,
    p_liability_type,
    p_category,
    p_transaction_type,
    p_from_asset_id,
    p_to_asset_id,
    p_liability_id,
    p_amount,
    p_principal_amount,
    p_interest_amount,
    p_remarks,
    p_liability_effect,
    p_liability_posting_amount,
    null
  );

  if v_due.frequency = 'One Time' then
    update public.dues d
    set
      status = 'Closed',
      last_settled_due_date = v_due.due_date,
      last_settlement_transaction_id = v_transaction.id,
      deleted_at = now()
    where d.id = v_due.id
      and d.user_id = v_user_id
    returning *
    into v_due;
  else
    update public.dues d
    set
      due_date = p_next_due_date,
      start_date = p_next_due_date,
      due_day = extract(day from p_next_due_date)::smallint,
      last_settled_due_date = v_due.due_date,
      last_settlement_transaction_id = v_transaction.id
    where d.id = v_due.id
      and d.user_id = v_user_id
    returning *
    into v_due;
  end if;

  return v_due;
end;
$$;

revoke insert, update, delete on table public.dues from authenticated;
grant select on table public.dues to authenticated;

revoke all on function public.save_pwm_due(
  text, text, uuid, uuid, text, text, text, numeric, numeric, numeric,
  text, date, date, integer, text, text, uuid
) from public, anon;

grant execute on function public.save_pwm_due(
  text, text, uuid, uuid, text, text, text, numeric, numeric, numeric,
  text, date, date, integer, text, text, uuid
) to authenticated;

revoke all on function public.close_pwm_due(uuid) from public, anon;
grant execute on function public.close_pwm_due(uuid) to authenticated;

revoke all on function public.settle_pwm_due(
  uuid, date, date, text, text, text, text, text, text, uuid, uuid, uuid,
  numeric, numeric, numeric, text, text, numeric
) from public, anon;

grant execute on function public.settle_pwm_due(
  uuid, date, date, text, text, text, text, text, text, uuid, uuid, uuid,
  numeric, numeric, numeric, text, text, numeric
) to authenticated;

commit;
