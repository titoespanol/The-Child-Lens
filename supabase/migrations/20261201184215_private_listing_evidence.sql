-- Preserve evidence in SQL while removing browser read access.
create table if not exists private.mch_evidence_archive (
  document_key text primary key,
  payload jsonb not null,
  archived_at timestamptz not null default now()
);
alter table private.mch_evidence_archive enable row level security;
revoke all on private.mch_evidence_archive from public, anon, authenticated;

-- A public boolean preserves founding-year presentation without exposing its evidence URL.
alter table public.organisations add column if not exists founding_year_verified boolean
  generated always as (coalesce(founding_year_source_url ~ '^https://[^/?#@[:space:]]+([/?#]|$)', false)) stored;
grant select(founding_year_verified) on public.organisations to anon, authenticated;
revoke select("sourceUrl", "sourceType", founding_year_source_url) on public.organisations from public, anon, authenticated;

-- Replace broad SELECT with the existing permitted columns except evidence.
-- Keep the existing row policies and write privileges unchanged.
do $$
declare tbl text; recipient text; columns_list text;
begin
  foreach tbl in array array['organisation_links','organisation_terms','funding_round'] loop
    foreach recipient in array array['anon','authenticated'] loop
      select string_agg(quote_ident(column_name), ', ' order by column_name) into columns_list
      from information_schema.column_privileges
      where table_schema='public' and table_name=tbl and grantee=recipient
        and privilege_type='SELECT' and column_name <> 'source_url';
      execute format('revoke select on public.%I from %I', tbl, recipient);
      execute format('revoke select(source_url) on public.%I from %I', tbl, recipient);
      if columns_list is not null then
        execute format('grant select(%s) on public.%I to %I', columns_list, tbl, recipient);
      end if;
    end loop;
    execute format('revoke select on public.%I from public', tbl);
    execute format('revoke select(source_url) on public.%I from public', tbl);
  end loop;
end $$;
notify pgrst, 'reload schema';
