-- PWM V2 - Supabase Migration
-- Schema Batch 4: Scoped Asset Identity
--
-- Allows the same Asset name in different Asset Group / Asset Type scopes.
-- Exact duplicates within the same owner + group + type + name remain blocked.
--
-- Run after:
-- 001_initial_schema.sql
-- 002_transaction_posting.sql
-- 003_dues.sql

begin;

drop index if exists public.assets_user_asset_name_uidx;

create unique index if not exists assets_user_group_type_name_uidx
  on public.assets (
    user_id,
    lower(asset_group),
    lower(asset_type),
    lower(asset_name)
  );

commit;
