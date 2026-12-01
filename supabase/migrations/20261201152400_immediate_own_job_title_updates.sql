-- Own title changes preserve publication state and appear immediately for an existing public affiliation.
create or replace function private.save_my_organisation_job_title(p_org text, p_title text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  member_id uuid := auth.uid();
  profile public.member_profiles;
  item public.member_public_affiliations;
  title text := pg_catalog.btrim(p_title);
begin
  if member_id is null or not private.registered_user() then
    raise exception 'Sign in first' using errcode = '42501';
  end if;
  if p_title is null or pg_catalog.char_length(title) > 160 then
    raise exception 'Use up to 160 characters for your job title' using errcode = '22023';
  end if;
  select * into profile from public.member_profiles where user_id = member_id for share;
  if not found or not (p_org = any(profile.organisation_ids)) or p_org is null or not exists (
    select 1 from public.organisations where id = p_org and archived_at is null
  ) then
    raise exception 'Add this organisation to your profile first' using errcode = '42501';
  end if;
  select * into item from public.member_public_affiliations
    where user_id = member_id and organisation_id = p_org for update;
  if found and item.role_is_organisation_specific and item.professional_role = title then
    return jsonb_build_object('status', item.status, 'revision', item.revision);
  end if;
  insert into public.member_public_affiliations
    (user_id, organisation_id, display_name, professional_role, role_is_organisation_specific, status)
  values (member_id, p_org, profile.display_name, title, true, 'private')
  on conflict (user_id, organisation_id) do update set
    professional_role = excluded.professional_role,
    role_is_organisation_specific = true,
    status = member_public_affiliations.status,
    revision = member_public_affiliations.revision + 1,
    updated_at = now()
  returning * into item;
  return jsonb_build_object('status', item.status, 'revision', item.revision);
end;
$$;
