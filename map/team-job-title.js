'use strict';
// Titles are attached to the signed-in member's saved organisation affiliation.
(() => {
  const root = document.getElementById('teamJobTitle');
  if (!root || !window.MCHAccountClient) return;
  const orgId = window.MCHOrganisationDisplay.idFor(new URL(location.href).searchParams.get('org'));
  if (!orgId) return;
  let generation = 0, client, subscribed = false;
  function add(tag, text, parent = root, attrs = {}) {
    const node = Object.assign(document.createElement(tag), attrs);
    node.textContent = text; parent.append(node); return node;
  }
  async function read(operation) {
    const result = await operation;
    if (result?.error) throw result.error;
    return result?.data;
  }
  async function render() {
    const stamp = ++generation;
    root.hidden = false; root.replaceChildren();
    add('h2', 'Your job title');
    const status = add('p', 'Loading…', root, {role: 'status', className: 'form-msg'});
    try {
      client = await window.MCHAccountClient.getClient();
      if (!subscribed) {
        subscribed = true;
        client.auth.onAuthStateChange(event => {
          if (['SIGNED_IN', 'SIGNED_OUT', 'USER_UPDATED'].includes(event)) setTimeout(render, 0);
        });
      }
      const {data: auth, error: authError} = await client.auth.getUser();
      if (stamp !== generation) return;
      if (authError || !auth?.user) {
        status.textContent = 'Sign in to edit your job title at this organisation.';
        const signIn = add('button', 'Sign in', root, {type: 'button', className: 'btn-secondary'});
        signIn.onclick = () => window.MCHAccountClient.open('home', signIn);
        return;
      }
      const user = auth.user;
      const profile = await read(client.from('member_profiles').select('organisation_ids').eq('user_id', user.id)
        .abortSignal(AbortSignal.timeout(8000)).maybeSingle());
      if (stamp !== generation) return;
      if (!profile?.organisation_ids?.includes(orgId)) {
        status.textContent = 'Add this organisation to your profile to set a job title here.';
        const edit = add('button', 'Edit profile', root, {type: 'button', className: 'btn-secondary'});
        edit.onclick = () => window.MCHAccountClient.open('profile', edit);
        return;
      }
      const saved = await read(client.from('member_public_affiliations')
        .select('professional_role,status,role_is_organisation_specific').eq('user_id', user.id).eq('organisation_id', orgId)
        .abortSignal(AbortSignal.timeout(8000)).maybeSingle());
      if (stamp !== generation) return;
      status.textContent = '';
      const form = add('form', '', root);
      const label = add('label', 'Job title at ' + window.MCHOrganisationDisplay.name(orgId), form, {className: 'profile-field'});
      const title = add('input', '', label, {type: 'text', value: saved?.professional_role || '', maxLength: 160, autocomplete: 'organization-title'});
      title.placeholder = 'Your job title';
      add('p', 'This title applies only to this organisation.', form, {className: 'field-help'});
      const save = add('button', 'Save job title', form, {type: 'submit', className: 'btn-primary'});
      form.onsubmit = async event => {
        event.preventDefault(); if (save.disabled) return;
        save.disabled = true; status.textContent = 'Saving…';
        try {
          const current = await read(client.auth.getUser());
          if (current?.user?.id !== user.id) throw new Error('Account changed');
          const result = await read(client.rpc('save_my_organisation_job_title', {p_org: orgId, p_title: title.value.trim()})
            .abortSignal(AbortSignal.timeout(10000)));
          if (stamp !== generation) return;
          status.textContent = result?.status === 'pending'
            ? 'Job title saved. Your team listing is still awaiting review.'
            : result?.status === 'public' ? 'Job title updated on this organisation’s team page.' : 'Job title saved for this organisation.';
          const members = document.getElementById('teamMembers');
          members.dataset.teamRevision = String(Number(members.dataset.teamRevision || 0) + 1);
          const roster = await window.MCHOrganisationTeam.load(orgId, {fresh: true});
          if (stamp !== generation) return;
          members.replaceChildren();
          if (roster.members.length) members.append(window.MCHOrganisationTeam.list(roster.members));
          document.getElementById('teamStatus').textContent = roster.complete
            ? roster.members.length ? '' : 'No team members listed yet.' : 'Couldn’t load the full team. Refresh to try again.';
        } catch {
          if (stamp === generation) status.textContent = 'Couldn’t confirm the save. Refresh to check your job title before trying again.';
        } finally { save.disabled = false; }
      };
    } catch {
      if (stamp !== generation) return;
      status.textContent = 'Couldn’t load your job title.';
      const retry = add('button', 'Try again', root, {type: 'button', className: 'btn-secondary'});
      retry.onclick = render;
    }
  }
  window.addEventListener('mch:affiliations-changed', render);
  render();
})();
