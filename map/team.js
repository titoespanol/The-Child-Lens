'use strict';
(async () => {
  const $ = id => document.getElementById(id);
  const status = $('teamStatus');
  const membersRoot = $('teamMembers');
  const form = $('workEmailForm');
  const notice = $('deliveryNotice');
  const claimStatus = $('claimStatus');
  const requested = new URL(location.href).searchParams.get('org');
  const id = requested && window.MCHOrganisationDisplay.idFor(requested);
  const supabase = 'https://zbhvwduyohpiiksyjqba.supabase.co';
  const apikey = 'sb_publishable_P_gC6PJRohYkXn1nMBGC4A_bHKkQmef';

  let org;
  try {
    if (id) org = await findOrganisation(id);
  } catch {
    status.textContent = 'Couldn’t load this team. Refresh to try again.';
    return;
  }
  if (!org) {
    status.textContent = 'Organisation not found.';
    return;
  }

  const title = org.name + ' team';
  $('teamMain').querySelector('h1').textContent = title;
  document.title = title;
  const published = window.MCHPublishedProfiles?.has(id);
  const back = $('backOrganisation');
  back.href = published ? (window.MCHProfilePaths?.[id] || '/map/organisations/' + encodeURIComponent(id) + '/') : '/directory/?organisation=' + encodeURIComponent(window.MCHOrganisationDisplay.reference(id));
  back.textContent = published ? 'Organisation profile' : 'Find in Directory';
  $('teamBack').hidden = false;
  notice.closest('section').hidden = false;

  const rosterRevision = membersRoot.dataset.teamRevision || '0';
  const { members, complete } = await window.MCHOrganisationTeam.load(id);
  if ((membersRoot.dataset.teamRevision || '0') === rosterRevision) {
    if (members.length) membersRoot.append(window.MCHOrganisationTeam.list(members));
    status.textContent = complete ? (members.length ? '' : 'No team members listed yet.')
      : 'Couldn’t load the full team. Refresh to try again.';
  }

  if (window.MCH_TEAM_CONFIG?.deliveryEnabled) {
    notice.textContent = 'Checking whether you can claim this organisation…';
    await Promise.all([
      loadVerifiedTeam(),
      prepareVerification().catch(() => {
        notice.textContent = 'Couldn’t load work email verification. Refresh to try again.';
      })
    ]);
  }

  async function findOrganisation(orgId) {
    try {
      const response = await fetch('data/organisations.json', { signal: AbortSignal.timeout(5000) });
      if (response.ok) {
        const organisation = (await response.json()).find(row => String(row.id) === orgId);
        if (organisation) return organisation;
      }
    } catch { /* The public directory may have a newer listing. */ }
    const query = new URLSearchParams({ select: 'id,name', id: 'eq.' + orgId, limit: '1' });
    const response = await fetch(`${supabase}/rest/v1/organisations?${query}`, {
      headers: { apikey }, signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) throw Error('Directory unavailable');
    return (await response.json())[0];
  }

  async function loadVerifiedTeam() {
    try {
      const response = await fetch(supabase + '/rest/v1/rpc/list_verified_organisation_team', {
        method: 'POST', headers: { apikey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_org: id }), signal: AbortSignal.timeout(8000)
      });
      if (!response.ok) throw Error('Verified team unavailable');
      const rows = await response.json();
      if (!Array.isArray(rows)) throw Error('Invalid team data');
      if (!rows.length) return;
      const section = document.createElement('section');
      const heading = document.createElement('h2');
      heading.textContent = 'Verified team members';
      section.append(heading, window.MCHOrganisationTeam.list(rows.filter(row => row.name)));
      membersRoot.after(section);
    } catch {
      status.textContent = 'Couldn’t load the full team. Refresh to try again.';
    }
  }

  function linkedWorkEmail(client, existing, choice) {
    const section = document.createElement('section');
    section.className = 'linked-work-email';
    const heading = document.createElement('h3');
    heading.textContent = 'Linked work email';
    const address = document.createElement('p');
    address.textContent = existing.workEmail;
    const membership = document.createElement('p');
    membership.textContent = existing.memberRole ? 'Membership reviewed' :
      existing.claimStatus === 'pending' ? 'Claim awaiting review' : 'Email verified';
    const warning = document.createElement('p');
    warning.textContent = 'Removing this email withdraws pending claims and removes your verified Team membership and editing access. You can still sign in as usual.';
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Remove work email';
    remove.className = 'btn-secondary';
    section.append(heading, address, membership, warning, remove);
    form.before(section);
    choice.checked = Boolean(existing.isPublic);
    choice.onchange = async () => {
      const wanted = choice.checked;
      choice.disabled = true;
      try {
        const result = await client.rpc('set_team_publication', { p_org: id, p_public: wanted });
        if (result.error) throw result.error;
        claimStatus.textContent = wanted ? 'Choice saved. Your details appear once membership is approved and the Team page is public.'
          : 'Your verified Team listing is private.';
      } catch {
        choice.checked = !wanted;
        claimStatus.textContent = 'Couldn’t save your sharing choice. Try again.';
      } finally { choice.disabled = false; }
    };
    remove.onclick = async () => {
      remove.disabled = true;
      try {
        const result = await client.rpc('remove_my_work_email_and_team_access', { p_org: id });
        if (result.error) throw result.error;
        section.remove();
        choice.checked = false;
        choice.onchange = null;
        claimStatus.textContent = 'Work email and verified Team access removed.';
        $('workEmail').focus();
      } catch {
        claimStatus.textContent = 'Couldn’t confirm removal. Refresh to check.';
        remove.disabled = false;
      }
    };
  }

  async function prepareVerification() {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0/dist/umd/supabase.js';
    await new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
    const client = window.supabase.createClient(supabase, apikey);
    const { data, error } = await client.auth.getUser();
    if (error || !data?.user) {
      notice.textContent = '';
      const signIn = document.createElement('a');
      signIn.href = '/map/?account=1';
      signIn.textContent = 'Sign in';
      notice.append(signIn, ' to claim this organisation, then return to this page.');
      return;
    }
    const own = await client.rpc('get_my_organisation_team');
    if (own.error) throw own.error;
    const existing = (own.data || []).find(row => row.organisationId === id);
    const choice = $('publishTeam');
    if (existing) linkedWorkEmail(client, existing, choice);

    const email = $('workEmail');
    const code = $('workCode');
    const fields = $('workCodeFields');
    const send = $('sendWorkCode');
    const verify = $('verifyWorkCode');
    let challenge;
    let busy = false;
    notice.textContent = 'We review claims before granting editing access. Keep signing in with your usual email.';
    form.hidden = false;

    email.addEventListener('input', () => {
      if (!challenge) return;
      challenge = undefined;
      code.value = '';
      fields.hidden = verify.hidden = true;
      code.required = false;
      send.textContent = 'Send code';
      send.type = 'submit';
      claimStatus.textContent = '';
    });
    async function sendCode() {
      claimStatus.textContent = 'Sending code…';
      const { data, error } = await client.functions.invoke('work-email-verification', {
        body: { action: 'start', email: email.value, organisationId: id }
      });
      if (error || data?.error || !data?.challengeId) throw Error();
      challenge = data.challengeId;
      code.value = '';
      fields.hidden = verify.hidden = false;
      code.required = true;
      send.textContent = 'Send a new code';
      send.type = 'button';
      claimStatus.textContent = 'Check your work inbox. Only the latest code works, and it expires in ten minutes.';
      code.focus();
    }
    async function submitClaim() {
      const { data, error } = await client.functions.invoke('work-email-verification', {
        body: { action: 'verify', challengeId: challenge, code: code.value }
      });
      if (error || !data?.verified) throw Error();
      const result = await client.rpc('request_verified_organisation_claim', { p_org: id, p_public: choice.checked });
      if (result.error) throw result.error;
      form.hidden = true;
      claimStatus.textContent = 'Claim sent for review.';
      claimStatus.focus();
    }
    async function run(submitting) {
      if (busy) return;
      busy = send.disabled = verify.disabled = true;
      email.readOnly = true;
      try {
        if (submitting) await submitClaim();
        else await sendCode();
      } catch {
        claimStatus.textContent = submitting ? 'Couldn’t confirm your claim. Check the code or contact map@thechildlens.com.'
          : 'Couldn’t send a code. Check your work email or try again.';
      } finally {
        busy = send.disabled = verify.disabled = false;
        email.readOnly = false;
      }
    }
    send.addEventListener('click', () => { if (challenge && email.reportValidity()) run(false); });
    form.addEventListener('submit', event => {
      event.preventDefault();
      run(Boolean(challenge));
    });
  }
})();
