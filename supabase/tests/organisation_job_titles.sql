-- Integration checks use synthetic users and roll back every fixture and change.
begin;
do $$
declare
  member_id uuid := gen_random_uuid();
  other_id uuid := gen_random_uuid();
  org_a text := 'seed-1';
  org_b text;
  forbidden_org text;
  result jsonb;
  revision_before bigint;
begin
  select id into org_b from public.organisations where id<>org_a and archived_at is null order by id limit 1;
  select id into forbidden_org from public.organisations where id not in(org_a,org_b) and archived_at is null order by id limit 1;
  if org_b is null or forbidden_org is null then raise exception 'Fixture organisations unavailable'; end if;
  insert into auth.users(id,aud,role,raw_user_meta_data,is_anonymous)
    values(member_id,'authenticated','authenticated','{"full_name":"Job title QA"}',false),
          (other_id,'authenticated','authenticated','{"full_name":"Other job title QA"}',false);
  insert into public.member_profiles(user_id,display_name,role,organisation_ids,notice_version)
    values(member_id,'Job title QA','General profile role',array[org_a,org_b],'qa-rollback'),
          (other_id,'Other job title QA','Other profile role',array[org_a],'qa-rollback');
  insert into public.member_public_affiliations(user_id,organisation_id,display_name,professional_role,status)
    values(other_id,org_a,'Other job title QA','Other person title','private');
  perform set_config('request.jwt.claim.sub',member_id::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',member_id,'role','authenticated')::text,true);
  execute 'set local role authenticated';
  result := public.save_my_organisation_job_title(org_a,'  Founder  ');
  if result->>'status'<>'private' then raise exception 'Private title was published'; end if;
  perform public.save_my_organisation_job_title(org_b,'Adviser');
  if (select professional_role from public.member_public_affiliations where user_id=member_id and organisation_id=org_a)<>'Founder'
    or (select professional_role from public.member_public_affiliations where user_id=member_id and organisation_id=org_b)<>'Adviser'
    then raise exception 'Titles are not independent'; end if;
  if (select role from public.member_profiles where user_id=member_id)<>'General profile role' then raise exception 'General role changed'; end if;
  if exists(select 1 from public.member_public_affiliations where user_id=other_id) then raise exception 'RLS exposed another member'; end if;
  begin
    perform public.save_my_organisation_job_title(forbidden_org,'Unrelated title');
    raise exception 'Unrelated organisation accepted';
  exception when insufficient_privilege then null; end;
  begin
    perform public.save_my_organisation_job_title(org_a,repeat('a',161));
    raise exception 'Overlong title accepted';
  exception when invalid_parameter_value then null; end;
  perform public.set_public_affiliation(org_a,true);
  if (select professional_role from public.member_public_affiliations where user_id=member_id and organisation_id=org_a)<>'Founder' then raise exception 'Sharing overwrote organisation title'; end if;
  execute 'reset role';
  update public.member_public_affiliations set status='public' where user_id=member_id and organisation_id=org_a;
  if not exists(select 1 from jsonb_array_elements(public.list_public_affiliations(org_a)) x where x->>'name'='Job title QA' and x->>'jobTitle'='Founder') then raise exception 'Approved title missing from public roster'; end if;
  execute 'set local role authenticated';
  result := public.save_my_organisation_job_title(org_a,'Director');
  if result->>'status'<>'public' then raise exception 'Own title change unnecessarily required approval'; end if;
  if not exists(select 1 from jsonb_array_elements(public.list_public_affiliations(org_a)) x where x->>'name'='Job title QA' and x->>'jobTitle'='Director') then raise exception 'Own title change was not immediately public'; end if;
  select revision into revision_before from public.member_public_affiliations where user_id=member_id and organisation_id=org_a;
  perform public.save_my_organisation_job_title(org_a,'Director');
  if (select revision from public.member_public_affiliations where user_id=member_id and organisation_id=org_a)<>revision_before then raise exception 'Unchanged save altered review revision'; end if;
  perform public.set_public_affiliation(org_b,true);
  result := public.save_my_organisation_job_title(org_b,'Unapproved listing title');
  if result->>'status'<>'pending' then raise exception 'An unapproved affiliation was published'; end if;
  if exists(select 1 from jsonb_array_elements(public.list_public_affiliations(org_b)) x where x->>'name'='Job title QA') then raise exception 'Unapproved affiliation leaked'; end if;
  perform public.save_my_organisation_job_title(org_b,'');
  if (select professional_role from public.member_public_affiliations where user_id=member_id and organisation_id=org_b)<>'' then raise exception 'Title could not be cleared'; end if;
  execute 'reset role';
  if (select professional_role from public.member_public_affiliations where user_id=other_id and organisation_id=org_a)<>'Other person title' then raise exception 'Other member changed'; end if;
  if has_function_privilege('anon','public.save_my_organisation_job_title(text,text)','execute') then raise exception 'Anonymous title writes enabled'; end if;
  if has_table_privilege('authenticated','public.member_public_affiliations','update') then raise exception 'Direct affiliation updates enabled'; end if;
  perform set_config('request.jwt.claim.sub','',true);
  perform set_config('request.jwt.claims','{}',true);
  execute 'set local role authenticated';
  begin
    perform public.save_my_organisation_job_title(org_a,'No user');
    raise exception 'Missing identity accepted';
  exception when insufficient_privilege then null; end;
  execute 'reset role';
end;
$$;
rollback;
select 'PASS: independent titles, owner isolation, sharing preservation, immediate public edits, unchanged membership review, validation, clearing and anonymous rejection; all fixtures rolled back' as result;
