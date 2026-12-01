-- Organisation-specific titles preserve the existing private/pending/public review model.
alter table public.member_public_affiliations
  add column if not exists role_is_organisation_specific boolean not null default false;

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
    status = case when member_public_affiliations.status = 'public' then 'pending'
      else member_public_affiliations.status end,
    revision = member_public_affiliations.revision + 1,
    updated_at = now()
  returning * into item;
  return jsonb_build_object('status', item.status, 'revision', item.revision);
end;
$$;
revoke all on function private.save_my_organisation_job_title(text,text) from public, anon, authenticated;
grant execute on function private.save_my_organisation_job_title(text,text) to authenticated;

create or replace function public.save_my_organisation_job_title(p_org text, p_title text)
returns jsonb language sql security invoker set search_path = '' as $$
  select private.save_my_organisation_job_title(p_org, p_title);
$$;
revoke all on function public.save_my_organisation_job_title(text,text) from public, anon, authenticated;
grant execute on function public.save_my_organisation_job_title(text,text) to authenticated;

-- Resharing an affiliation must retain its own title rather than replace it with the general role.
create or replace function public.set_public_affiliation(p_org text, p_public boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare member_id uuid := auth.uid(); profile public.member_profiles; result public.member_public_affiliations;
begin
  if member_id is null or not private.registered_user() then raise exception 'Sign in first' using errcode='42501'; end if;
  if p_public is null then raise exception 'Choose public or private' using errcode='22023'; end if;
  if not p_public then
    update public.member_public_affiliations set status='private',revision=revision+1,updated_at=now()
      where user_id=member_id and organisation_id=p_org returning * into result;
    return jsonb_build_object('status','private');
  end if;
  select * into profile from public.member_profiles where user_id=member_id for share;
  if not found or not p_org=any(profile.organisation_ids) or not exists(
    select 1 from public.organisations where id=p_org and archived_at is null
  ) then raise exception 'Save this affiliation in your private profile first' using errcode='22023'; end if;
  insert into public.member_public_affiliations(user_id,organisation_id,display_name,professional_role)
    values(member_id,p_org,profile.display_name,profile.role)
  on conflict(user_id,organisation_id) do update set
    display_name=excluded.display_name,
    professional_role=case when member_public_affiliations.role_is_organisation_specific
      then member_public_affiliations.professional_role else excluded.professional_role end,
    status='pending',revision=member_public_affiliations.revision+1,updated_at=now()
  returning * into result;
  return jsonb_build_object('status',result.status,'revision',result.revision);
end;
$$;

create or replace function public.list_public_affiliations(p_org text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
    'name', affiliation.display_name,
    'role', affiliation.professional_role,
    'jobTitle', case when affiliation.role_is_organisation_specific then affiliation.professional_role end,
    'affiliation', 'Self-reported',
    'photoPath', photo.object_path,
    'photoUrl', case when profile.team_photo_public and photo.object_path is null
      then private.member_team_provider_photo(profile.user_id, profile.photo_provider) end
  )) order by affiliation.display_name, affiliation.id), '[]'::jsonb)
  from (
    select id,user_id,display_name,professional_role,role_is_organisation_specific
    from public.member_public_affiliations
    where organisation_id=p_org and status='public'
    order by display_name,id limit 100
  ) affiliation
  left join public.member_profiles profile on profile.user_id=affiliation.user_id
  left join public.member_photo_preferences photo on photo.user_id=affiliation.user_id and profile.team_photo_public
  where exists (
    select 1 from public.organisations organisation
    join public.section_visibility visibility on visibility.org_id=organisation.id
    where organisation.id=p_org and organisation.archived_at is null
      and visibility.section='core' and visibility.audience='public'
  );
$$;
