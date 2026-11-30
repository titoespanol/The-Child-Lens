'use strict';
(() => {
  const config = window.MCH_PROFILES || { enabled: false };
  const dialog = document.getElementById('authModal');
  let modal = dialog;
  let modalHeader, modalHeading;
  const opener = document.getElementById('authBtn');
  if (!modal || !opener) return;
  function authReturnUrl() {
    const isMainSite = ['thechildlens.com', 'www.thechildlens.com'].includes(window.location.hostname);
    const destination = new URL(isMainSite ? '/map/' : './', window.location.href);
    if (route === 'updates') destination.searchParams.set('updates', '1');
    return destination.href;
  }
  let client = typeof dbClient === 'undefined' ? null : dbClient;
  let loadingClient = null;
  let subscribed = false;
  function subscribe() {
    if (subscribed || !client) return;
    subscribed = true;
    // Run outside the SDK's auth lock. Token refresh must not erase unsaved edits.
    client.auth.onAuthStateChange((event, session) => setTimeout(() => {
      opener.textContent = 'My account';
      if(event === 'SIGNED_OUT'){
        currentUser=null;setupReceipt=null;generation++;modal.replaceChildren();
        try { for(let i=window.sessionStorage.length-1;i>=0;i--){const key=window.sessionStorage.key(i);if(key?.startsWith('mch:onboarding:'))window.sessionStorage.removeItem(key);} } catch {}
      }
      if (event === 'SIGNED_OUT' || (session?.user?.id !== currentUser?.id && event === 'SIGNED_IN')) {
        if (dialog.open) refresh().catch(showUnavailable);
      }
    }, 0));
  }
  async function getClient() {
    if (client) { subscribe(); return client; }
    if (!loadingClient) loadingClient = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0/dist/umd/supabase.js';
      script.async = true;
      const timer = setTimeout(() => { script.remove(); reject(new Error('Sign-in unavailable')); }, 8000);
      script.onerror = () => { clearTimeout(timer); reject(new Error('Sign-in unavailable')); };
      script.onload = () => {
        clearTimeout(timer);
        if (!window.supabase?.createClient) { reject(new Error('Sign-in unavailable')); return; }
        client = window.supabase.createClient('https://zbhvwduyohpiiksyjqba.supabase.co', 'sb_publishable_P_gC6PJRohYkXn1nMBGC4A_bHKkQmef');
        subscribe();
        resolve(client);
      };
      document.head.append(script);
    }).catch(error => { loadingClient = null; throw error; });
    return loadingClient;
  }
  window.MCHAccountClient = { getClient };
  const returnUrl = new URL(window.location.href);
  const entryQuery = returnUrl.searchParams;
  const fragment = new URLSearchParams(returnUrl.hash.slice(1));
  const hasReturn = entryQuery.has('code') || entryQuery.has('error') || fragment.has('access_token') || fragment.has('error');
  let isReturn = hasReturn;
  const updatesEntry = entryQuery.get('updates') === '1';
  const suggestionEntry = entryQuery.get('memberSuggestion') === '1' || entryQuery.get('suggest') === 'organisation';
  let route = updatesEntry ? 'updates' : suggestionEntry ? 'suggest' : entryQuery.get('review') === '1' ? 'review' : 'home';
  let suggestFromAccount = false;
  // Consume the redirect intent once; ordinary visits start at the account overview.
  try {
    const pending = window.sessionStorage?.getItem('mch-account-route');
    if (!updatesEntry && hasReturn && ['home', 'profile', 'updates', 'suggest', 'review'].includes(pending)) route = pending;
    window.sessionStorage?.removeItem?.('mch-account-route');
  } catch {}
  let currentUser = null;
  let generation = 0;
  let setupReceipt = null;
  function node(tag, text, parent, attrs = {}) {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    Object.assign(e, attrs);
    if (parent) parent.append(e);
    return e;
  }
  function field(parent, title, type = 'text', value = '', required = false, maxLength = 200) {
    const label = node('label', title, parent, { className: 'profile-field' });
    return node(type === 'textarea' ? 'textarea' : 'input', '', label,
      { ...(type === 'textarea' ? {} : { type }), value, required, maxLength });
  }
  function check(parent, text, checked = false) {
    const label = node('label', '', parent, { className: 'profile-choice' });
    const input = node('input', '', label, { type: 'checkbox', checked });
    node('span', text, label);
    return input;
  }
  function shell(title) {
    if (!modalHeader) {
      dialog.replaceChildren();
      modal = node('div', '', dialog, { className: 'account-modal-scroll' });
      modalHeader = node('div', '', modal, { className: 'modal-header' });
      modalHeading = node('h2', title, modalHeader, { id: 'authTitle' });
      const close = node('button', '×', modalHeader, { type: 'button', className: 'modal-close' });
      close.onclick = () => dialog.close();
    } else {
      modal.replaceChildren(); modal.append(modalHeader); modalHeading.textContent = title;
    }
    modalHeader.querySelector('.modal-close').setAttribute('aria-label', route === 'suggest' ? 'Close suggestion' : 'Close account');
    modal.scrollTop = 0;
  }
  function message(parent) {
    const p = node('p', '', parent, { className: 'form-msg' });
    p.setAttribute('role', 'status');
    return p;
  }
  async function bounded(operation) {
    let timer;
    try {
      return await Promise.race([operation, new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('Connection timed out')), 10000);
      })]);
    } finally { clearTimeout(timer); }
  }
  async function action(button, status, operation) {
    button.disabled = true;
    status.textContent = 'Working…';
    try { await operation(); } catch { status.textContent = 'Something went wrong. Try again or email map@thechildlens.com.'; }
    finally { button.disabled = false; }
  }
  function legal(parent) {
    const p = node('p', 'By signing in, you agree to the ', parent);
    node('a', 'Terms of use', p, { href: config.termsUrl });
    p.append(' and acknowledge the ');
    node('a', 'Privacy notice', p, { href: config.privacyUrl });
    p.append('.');
  }
  function showUnavailable() {
    shell('Sign-in unavailable');
    node('p', 'Check your connection and try again.', modal);
    const retry = node('button', 'Try again', modal, { type: 'button', className: 'btn-primary' });
    retry.onclick = () => refresh().catch(showUnavailable);
  }
  const suggestionEmail = 'mailto:map@thechildlens.com?subject=Organisation%20suggestion';
  function suggestByEmail(parent) {
    const note = node('p', '', parent);
    node('a', 'Email a suggestion', note, { href: suggestionEmail });
    note.append(' with the organisation’s name and a public link to its work in children’s health.');
  }
  function login() {
    shell(route === 'updates' ? 'Get email updates' : route === 'suggest' ? 'Suggest an organisation' : 'Sign in');
    if (!config.enabled || !client) {
      node('p', config.enabled ? 'Connecting to sign-in…' : 'Sign-in is unavailable. You can still browse the map and directory.', modal);
      if (!config.enabled && route === 'suggest') suggestByEmail(modal);
      return;
    }
    node('p', route === 'updates'
      ? 'Sign in to choose which updates you’d like. Accounts are for ages 16 and over.'
      : route === 'suggest' ? 'Sign in to send your suggestion. Accounts are for ages 16 and over.'
      : 'Accounts are for ages 16 and over. You can browse without signing in.', modal);
    const status = message(modal);
    for (const [provider, name] of [['google', 'Google']]) {
      if (provider === 'google' && config.googleEnabled === false) {
        node('p', 'Sign in with an email link.', modal);
        continue;
      }
      const b = node('button', `Continue with ${name}`, modal, { type: 'button', className: 'btn-primary profile-provider' });
      b.onclick = () => action(b, status, async () => {
        try { window.sessionStorage?.setItem('mch-account-route', route); } catch {}
        const { error } = await client.auth.signInWithOAuth({ provider,
          options: { redirectTo: authReturnUrl(), scopes: 'openid profile email' } });
        if (error) throw error;
        status.textContent = `Continuing to ${name}…`;
      });
    }
    const form = node('form', '', modal);
    const email = field(form, 'Email address', 'email', '', true, 254);
    email.autocomplete = 'email';
    const send = node('button', 'Send sign-in link', form, { type: 'submit', className: 'btn-primary' });
    form.onsubmit = event => {
      event.preventDefault();
      action(send, status, async () => {
        try { window.sessionStorage?.setItem('mch-account-route', route); } catch {}
        const { error } = await client.auth.signInWithOtp({ email: email.value.trim(), options: {
          emailRedirectTo: authReturnUrl()
        } });
        if (error) {
          status.textContent = ['over_email_send_rate_limit', 'over_request_rate_limit'].includes(error.code)
            ? 'Too many sign-in requests. Please wait a few minutes before trying again.'
            : error.code === 'email_address_not_authorized'
              ? 'Email sign-in is not yet available for this address. Contact map@thechildlens.com.'
              : 'We could not send a sign-in link. Please try again later.';
          return;
        }
        status.textContent = 'Check your inbox for the sign-in link. It may take a few minutes.';
      });
    };
    if (route === 'suggest') suggestByEmail(modal);
    const privacy = node('details', '', modal, { className: 'account-help' });
    node('summary', 'What we use to sign you in', privacy);
    node('p', 'We use your name and email to set up your account. We don’t access your inbox or contacts. Email updates are optional.', privacy);
    legal(modal);
  }
  function addSignOut(parent) {
    const logout = node('button', 'Sign out', parent, { type: 'button', className: 'btn-secondary' });
    const status = message(parent);
    logout.onclick = () => action(logout, status, async () => {
      const { error } = await bounded(client.auth.signOut({ scope: 'local' }));
      if (error) throw error;
      route = 'home'; await refresh();
    });
  }
  function accountShell(title, showBack = route !== 'home') {
    shell(title);
    if (showBack) {
      const nav = node('div', '', modal, { className: 'account-actions' });
      const back = node('button', 'Back to account', nav, { type: 'button', className: 'btn-secondary' });
      back.onclick = () => { route = 'home'; refresh().catch(showUnavailable); };
    }
    return message(modal);
  }
  async function account(user, stamp) {
    accountShell('Your account');
    if (setupReceipt?.userId === user.id) {
      node('p', setupReceipt.message, modal, {className: 'form-msg', role: 'status'});
      setupReceipt = null;
    }
    const overview = node('div', '', modal, { className: 'account-overview' });
    const affiliations = node('section', '', overview, { className: 'account-affiliations' });
    node('h3', 'Your affiliations', affiliations);
    const summary = node('p', 'Loading…', affiliations, { className: 'account-summary' });
    const names = node('div', '', affiliations, { className: 'account-affiliation-names' });
    const edit = node('button', 'Edit profile', overview, { type: 'button', className: 'account-option' });
    edit.onclick = () => { route = 'profile'; refresh().catch(showUnavailable); };
    const contact = node('button', 'Email preferences', overview, { type: 'button', className: 'account-option' });
    contact.onclick = () => { route = 'updates'; refresh().catch(showUnavailable); };
    const suggest = node('button', 'Suggest an organisation', overview, { type: 'button', className: 'account-option' });
    suggest.onclick = () => { suggestFromAccount = true; route = 'suggest'; refresh().catch(showUnavailable); };
    const reviewer = node('div', '', overview);
    // A visible link is navigation only. Every moderation RPC still checks the caller.
    bounded(client.rpc('moderator_access').abortSignal(AbortSignal.timeout(5000))).then(result => {
      if (stamp !== generation || currentUser?.id !== user.id) return;
      if (!result.error && result.data === true) {
        node('a', 'Moderation dashboard', reviewer, { href: 'moderation.html', className: 'account-option' });
      } else if (result.error) {
        node('p', 'Reviewer access could not be checked. Reopen My account to try again.', reviewer, {className:'field-help',role:'status'});
      }
    }).catch(() => {
      if (stamp === generation) node('p', 'Reviewer access could not be checked. Reopen My account to try again.', reviewer, {className:'field-help',role:'status'});
    });
    node('a', 'Saved organisations', overview, { href: (window.location.hostname === 'thechildlens.com' || window.location.hostname === 'www.thechildlens.com' ? '/directory/' : 'directory.html') + '?saved=1', className: 'account-option' });
    const help = node('details', '', overview, { className: 'account-help' });
    node('summary', 'Privacy and account help', help);
    node('a', 'Privacy notice', help, { href: config.privacyUrl });
    node('a', 'Request account deletion', help, { href: 'mailto:privacy@thechildlens.com?subject=Delete%20my%20Mapping%20Children%27s%20Health%20account' });
    const accountFooter = node('div', '', modal, { className: 'account-actions' });
    addSignOut(accountFooter);
    try {
      const result = await bounded(client.from('member_profiles').select('organisation_ids').eq('user_id', user.id).maybeSingle());
      if (stamp !== generation) return;
      if (result.error) throw result.error;
      const ids = (result.data?.organisation_ids || []).map(String);
      summary.textContent = ids.length ? '' : 'No affiliations yet.';
      if (ids.length) {
        const directory = await client.from('organisations').select('id,name,type,city,country').abortSignal(AbortSignal.timeout(5000));
        if (stamp !== generation) return;
        if (directory.error) throw directory.error;
        for (const id of ids) {
          const org = directory.data?.find(item => String(item.id) === id);
          node('p', org?.name || 'Saved organisation currently unavailable', names);
        }
      }
    } catch { if (stamp === generation) summary.textContent = 'Couldn’t load your affiliations. Open your profile to try again.'; }
  }
  function suggestion(user) {
    accountShell('Suggest an organisation', suggestFromAccount);
    if (window.MCH_SUBMISSIONS_ENABLED !== true) {
      node('p', 'Online suggestions are paused.', modal);
      suggestByEmail(modal);
      return;
    }
    node('p', 'We review suggestions before adding them to the directory.', modal);
    const form = node('form', '', modal);
    const name = field(form, 'Organisation name', 'text', '', true, 200);
    const typeLabel = node('label', 'Type', form, { className: 'profile-field' });
    const type = node('select', '', typeLabel, { required: true, disabled: true });
    node('option', 'Loading…', type, { value: '' });
    const typeStatus = message(form);
    const city = field(form, 'City or town', 'text', '', true, 120);
    const country = field(form, 'Country', 'text', '', true, 120);
    const website = field(form, 'Website or public source', 'url', '', true, 2000);
    website.placeholder = 'https://';
    const address = field(form, 'Public address (optional)', 'textarea', '', false, 500);
    const privacy = node('p', 'Use public information only. Leave out patient details, home addresses and confidential material.', form, { className: 'field-help', id: 'suggestion-public-info' });
    address.setAttribute('aria-describedby', privacy.id);
    const send = node('button', 'Send suggestion', form, { type: 'submit', className: 'btn-primary', disabled: true });
    const status = message(form);

    async function loadTypes() {
      type.disabled = send.disabled = true;
      typeStatus.replaceChildren();
      try {
        const result = await bounded(client.from('taxonomy_terms').select('label').eq('facet', 'organisation_type').abortSignal(AbortSignal.timeout(5000)));
        if (result.error || !Array.isArray(result.data) || !result.data.length) throw new Error('Types unavailable');
        const types = [...new Set(result.data.map(row => row.label).filter(Boolean))].sort();
        type.replaceChildren();
        node('option', 'Choose a type', type, { value: '' });
        types.forEach(label => node('option', label, type, { value: label }));
        type.disabled = send.disabled = false;
      } catch {
        typeStatus.textContent = 'Couldn’t load organisation types. ';
        const retry = node('button', 'Try again', typeStatus, { type: 'button', className: 'btn-secondary' });
        retry.onclick = loadTypes;
      }
    }
    loadTypes();
    form.onsubmit = event => {
      event.preventDefault();
      if (send.disabled) return;
      const payload = {
        name: name.value.trim(), org_type: type.value.trim(), city: city.value.trim(),
        country: country.value.trim(), website: website.value.trim(), address: address.value.trim() || null
      };
      for (const [input, value, label] of [[name, payload.name, 'the organisation name'], [city, payload.city, 'a city or town'], [country, payload.country, 'a country']]) {
        if (!value || value.length > input.maxLength) {
          feedback(status, value ? `Use up to ${input.maxLength} characters for ${label}.` : `Enter ${label}.`);
          input.focus();
          return;
        }
      }
      if (!payload.org_type || payload.org_type.length > 100) {
        feedback(status, 'Choose an organisation type.'); type.focus(); return;
      }
      if (payload.address?.length > address.maxLength) {
        feedback(status, 'Use up to 500 characters for the address.'); address.focus(); return;
      }
      try {
        const url = new URL(payload.website);
        if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || payload.website.length > 2000) throw Error();
        payload.website = url.href;
      } catch { feedback(status, 'Enter a public link starting with https:// or http://.'); website.focus(); return; }

      action(send, status, async () => {
        feedback(status, 'Sending…');
        const { data, error: authError } = await bounded(client.auth.getUser());
        if (authError || data?.user?.id !== user.id) { feedback(status, 'Sign in again to send your suggestion.'); return; }
        const uncertain = 'Couldn’t confirm your suggestion was sent. Email map@thechildlens.com to check.';
        let result;
        try {
          result = await bounded(client.from('org_suggestions').insert({ ...payload, suggested_by: user.id })
            .select('id,name,status').abortSignal(AbortSignal.timeout(10000)).single());
        } catch { feedback(status, uncertain); return; }
        if (!form.isConnected || !dialog.open) return;
        if (result.error || !result.data) {
          const error = result.error;
          feedback(status, error?.code === '23505' ? 'This organisation is already awaiting review.'
            : error?.code === 'P0001' && /limit reached/i.test(error.message || '') ? 'You’ve reached the suggestion limit. Try again later.'
            : error?.code === 'P0001' && /suggestions are paused/i.test(error.message || '') ? 'Online suggestions are paused. You can email map@thechildlens.com.'
            : uncertain);
          return;
        }
        accountShell('Suggestion sent', suggestFromAccount);
        node('p', `We’ll review ${result.data.name || payload.name} before adding it to the directory.`, modal);
        modalHeading.tabIndex = -1;
        modalHeading.focus();
      });
    };
  }
  function feedback(status, text) {
    status.textContent = text;
    status.scrollIntoView?.({ block: 'nearest' });
  }
  async function saveRequest(button, status, rpc, values, success) {
    if (button.disabled) return;
    await action(button, status, async () => {
      let result;
      try { result = await client.rpc(rpc, values).abortSignal(AbortSignal.timeout(12000)); }
      catch { feedback(status, 'We could not confirm the save. Reopen this screen to check your saved values before trying again.'); return; }
      if (result.error) {
        const error = result.error;
        const text = String(error.message || '');
        feedback(status, text.includes('verified account email')
          ? 'Use your verified sign-in email for now. A different contact address needs separate verification. You can still withdraw both choices.'
          : error.code === 'PGRST202' || error.code === '42P01'
            ? 'This feature is not ready on the server yet. Your changes have not been saved.'
            : /abort|timeout/i.test(text)
              ? 'We could not confirm the save. Reopen this screen to check your saved values before trying again.'
              : 'Your changes could not be saved. Please try again or contact map@thechildlens.com.');
        return;
      }
      success();
    });
  }
  async function preferences(user, stamp) {
    const loading = accountShell('Your email preferences');
    loading.textContent = 'Loading your choices…';
    let result;
    try { result = await bounded(client.from('member_contact_preferences').select('contact_email,tcl_opt_in,partner_opportunities_opt_in').eq('user_id', user.id).maybeSingle()); }
    catch { feedback(loading, 'Your choices could not be loaded. Reopen this screen to retry.'); return; }
    if (stamp !== generation) return;
    if (result.error) { feedback(loading, 'Contact preferences are unavailable. Your existing choices have not been changed.'); return; }
    loading.textContent = '';
    const saved = result.data;
    const form = node('form', '', modal, { noValidate: true });
    node('p', 'Choose which emails you’d like from The Child Lens. You can change your choices here at any time.', form);
    const contact = field(form, 'Contact email', 'email', saved?.contact_email || '', false, 254);
    contact.autocomplete = 'off';
    node('p', user.email ? `Use your sign-in email: ${user.email}` : 'Use your verified sign-in email.', form, {className: 'field-help'});
    const tcl = check(form, window.MCHAccountExtras.contactChoices.tcl, saved?.tcl_opt_in || false);
    const partner = check(form, window.MCHAccountExtras.contactChoices.partner, saved?.partner_opportunities_opt_in || false);
    node('p', 'We keep your address private, including when we email you about partners or sponsors.', form);
    node('p', 'Saving replaces any earlier email choices.', form);
    node('a', 'Privacy notice', form, { href: config.privacyUrl });
    const save = node('button', 'Save email preferences', form, { type: 'submit', className: 'btn-primary profile-provider' });
    const status = message(form);
    form.onsubmit = event => {
      event.preventDefault();
      if (save.disabled) return;
      if ((tcl.checked || partner.checked) && (!contact.value.trim() || !contact.checkValidity())) {
        feedback(status, 'Enter a valid contact email, or untick both choices to withdraw.'); contact.focus(); return;
      }
      if ((tcl.checked || partner.checked) && contact.value.trim().toLowerCase() !== (user.email || '').toLowerCase()) {
        feedback(status, 'For now, enter the verified sign-in email shown above. A different contact address needs separate verification.'); contact.focus(); return;
      }
      saveRequest(save, status, 'save_contact_preferences', {
        p_contact: contact.value.trim(), p_tcl: tcl.checked, p_partner_opportunities: partner.checked
      }, () => {
        if (!tcl.checked && !partner.checked) contact.value = '';
        feedback(status, tcl.checked || partner.checked ? 'Email preferences saved.' : 'Email updates are off. We’ve removed your contact address.');
      });
    };
  }
  function providerPictures(user) {
    const photos = [];
    for (const identity of user.identities || []) {
      if (!['google', 'linkedin_oidc'].includes(identity.provider)) continue;
      const raw = identity.identity_data?.picture || identity.identity_data?.avatar_url;
      try {
        const url = new URL(raw);
        const hosts = identity.provider === 'google' ? ['googleusercontent.com'] : ['licdn.com', 'licdn-ei.com'];
        if (url.protocol !== 'https:' || url.username || url.password || !hosts.some(host => url.hostname === host || url.hostname.endsWith('.' + host))) continue;
        photos.push({ provider: identity.provider, url: url.href, label: identity.provider === 'google' ? 'Google' : 'LinkedIn' });
      } catch { /* A provider picture is optional and may be absent or expired. */ }
    }
    return photos;
  }
  async function profile(user, stamp) {
    const loading = accountShell('Your profile');
    loading.textContent = 'Loading your profile…';
    let result;
    try { result = await bounded(client.from('member_profiles').select('display_name,role,bio,interests,organisation_ids,photo_provider,city,country,linkedin_url').eq('user_id', user.id).maybeSingle()); }
    catch { feedback(loading, 'Your profile could not be loaded. You can sign out or reopen this screen to retry.'); return; }
    if (stamp !== generation) return;
    if (result.error) { feedback(loading, 'Your profile could not be loaded. Reopen this screen to retry.'); return; }
    const saved = result.data;
    loading.textContent = '';
    node('p', 'Your profile is private. You can choose which affiliations to share.', modal);
    const form = node('form', '', modal, { noValidate: true });
    const name = field(form, 'Professional name', 'text', saved?.display_name || '', true, 120);
    name.autocomplete = 'name';
    const role = field(form, 'Role', 'text', saved?.role || '', false, 160);
    const bio = field(form, 'Short bio', 'textarea', saved?.bio || '', false, 1000);
    const interests = field(form, 'Areas of interest', 'text', saved?.interests || '', false, 500);
    const photos = providerPictures(user);
    let photoProvider = saved?.photo_provider || null;
    const photoSection = node('fieldset', '', form);
    node('legend', 'Profile photo', photoSection);
    node('p', 'You can upload a photo or use one from your sign-in provider. Loading a provider photo contacts its image service.', photoSection);
    const picture = node('img', '', photoSection, { className: 'profile-avatar', alt: 'Your chosen profile picture', hidden: true, referrerPolicy: 'no-referrer' });
    const pictureStatus = message(photoSection);
    function showPicture() {
      const chosen = photos.find(photo => photo.provider === photoProvider);
      picture.hidden = !chosen;
      if (chosen) picture.src = chosen.url;
      else picture.removeAttribute('src');
      pictureStatus.textContent = photoProvider && !chosen ? 'Your chosen account picture is unavailable. Reconnect that provider or choose no picture.' : '';
    }
    picture.onerror = () => { picture.hidden = true; pictureStatus.textContent = 'This picture could not be loaded. You can still save without a visible picture.'; };
    const removePhoto = node('button', 'Remove photo', photoSection, { type: 'button', className: 'btn-secondary' });
    removePhoto.onclick = async () => { try { await window.MCHAccountExtras.clearPhoto(client,user); photoProvider = null; showPicture(); } catch {pictureStatus.textContent='The custom photo could not be removed. Try again.';} };
    for (const photo of photos) {
      const choose = node('button', `Use ${photo.label} photo`, photoSection, { type: 'button', className: 'btn-secondary' });
      choose.onclick = async () => { try { await window.MCHAccountExtras.clearPhoto(client,user); photoProvider = photo.provider; showPicture(); } catch {pictureStatus.textContent='The photo choice could not be saved. Try again.';} };
    }
    showPicture();
    window.MCHAccountExtras.mountPhoto(client, user, photoSection, picture, pictureStatus);
    window.MCHAccountExtras.mountPhotoSharing(client, user, photoSection);
    const orgs = node('fieldset', '', form);
    node('legend', 'Affiliations', orgs);
    const selected = new Set((saved?.organisation_ids || []).map(String));
    const selectedList = node('div', '', orgs, { className: 'profile-selected-organisations' });
    const search = field(orgs, 'Find an organisation', 'search', '', false, 200);
    const options = node('div', '', orgs, { className: 'profile-organisations' });
    const affiliationStatus = message(orgs);
    let organisations = [];
    try {
      const result = await client.from('organisations').select('id,name,type,city,country').abortSignal(AbortSignal.timeout(5000));
      if (result.error || !Array.isArray(result.data) || !result.data.length) throw new Error('directory');
      organisations = result.data;
    } catch {
      try {
        const res = await fetch('data/organisations.json', { signal: AbortSignal.timeout(5000) });
        if (!res.ok) throw new Error('directory');
        organisations = await res.json();
      } catch { organisations = []; }
    }
    if (stamp !== generation) return;
    organisations = (Array.isArray(organisations) ? organisations : []).filter(org => org.id != null && typeof org.name === 'string');
    organisations.sort((a, b) => a.name.localeCompare(b.name));
    function renderSelection() {
      selectedList.replaceChildren();
      for (const id of selected) {
        const org = organisations.find(org => String(org.id) === id) ||
          (window.MCHOrganisationNames?.[id] ? {id, name: window.MCHOrganisationNames[id]} : null);
        const row = node('div', '', selectedList, { className: 'profile-affiliation' });
        if (org) node('a', org.name, row, { href: window.MCHOrganisationDisplay.companyPath(id) || `directory.html?organisation=${encodeURIComponent(window.MCHOrganisationDisplay.reference(id))}`, rel: 'noopener' });
        else node('span', 'Organisation unavailable', row);
        const remove = node('button', 'Remove', row, { type: 'button', className: 'btn-secondary' });
        remove.setAttribute('aria-label', `Remove ${org?.name || window.MCHOrganisationDisplay.name(id)}`);
        remove.onclick = () => { selected.delete(id); renderSelection(); renderMatches(); };
      }
    }
    function renderMatches() {
      options.replaceChildren();
      const term = search.value.trim().toLowerCase();
      if (term.length < 2) { affiliationStatus.textContent = organisations.length ? 'Enter at least two characters to search.' : 'Organisation search is unavailable. You can still save your profile.'; return; }
      const matches = organisations.filter(org => !selected.has(String(org.id)) && org.name.toLowerCase().includes(term));
      affiliationStatus.textContent = matches.length > 5 ? 'Narrow your search to see other organisations.' : matches.length ? '' : 'No matches.';
      for (const org of matches.slice(0, 5)) {
        const b = node('button', `Add ${org.name}`, options, { type: 'button', className: 'btn-primary profile-provider' });
        b.onclick = () => {
          if (selected.size >= 30) { feedback(affiliationStatus, 'You can select up to 30 affiliations. Remove one before adding another.'); return; }
          selected.add(String(org.id)); search.value = ''; renderSelection(); renderMatches();
        };
      }
    }
    search.oninput = renderMatches; renderSelection(); renderMatches();
    node('a', 'Suggest a missing organisation', orgs, { href: 'index.html?suggest=organisation', rel: 'noopener' });
    node('p', 'Affiliations are optional. Adding one does not give you permission to edit a listing.', orgs);
    const visibilityPanel = node('section', '', modal);
    window.MCHAccountExtras.mountAffiliations(client,user,visibilityPanel,selected,organisations);
    const preview = node('section', '', form, { className: 'profile-preview', hidden: true });
    preview.setAttribute('aria-label', 'Professional profile preview');
    const previewButton = node('button', 'Preview', form, { type: 'button', className: 'btn-secondary profile-provider' });
    previewButton.onclick = () => {
      preview.replaceChildren(); preview.hidden = false;
      if (!picture.hidden && picture.src) node('img', '', preview, { src: picture.src, alt: 'Your chosen profile picture', className: 'profile-avatar', referrerPolicy: 'no-referrer' });
      node('h3', name.value.trim() || 'Your name', preview);
      node('p', role.value.trim(), preview); node('p', bio.value.trim(), preview);
      node('p', interests.value.trim() ? `Interests: ${interests.value.trim()}` : '', preview);
      node('h4', 'Your affiliations', preview);
      for (const org of organisations.filter(org => selected.has(String(org.id)))) node('a', org.name, preview, { href: window.MCHOrganisationDisplay.companyPath(org.id) || `directory.html?organisation=${encodeURIComponent(window.MCHOrganisationDisplay.reference(org.id))}`, rel: 'noopener' });
      for (const id of selected) if (!organisations.some(org => String(org.id) === id)) node('p', 'Previously selected organisation — currently unavailable', preview);
      if (!selected.size) node('p', 'No affiliations', preview);
      preview.scrollIntoView?.({ block: 'nearest' });
    };
    const save = node('button', 'Save profile', form, { type: 'submit', className: 'btn-primary profile-provider' });
    const status = message(form);
    form.onsubmit = event => {
      event.preventDefault();
      if (!name.value.trim()) { feedback(status, 'Enter your name to save your profile.'); name.focus(); return; }
      saveRequest(save, status, 'save_professional_profile', {
        p_name: name.value.trim(), p_role: role.value.trim(), p_bio: bio.value.trim(), p_interests: interests.value.trim(), p_organisations: [...selected], p_photo_provider: photoProvider
      }, () => { feedback(status, 'Profile saved.');
        window.dispatchEvent?.(new Event('mch:affiliations-changed'));
        visibilityPanel.replaceChildren();window.MCHAccountExtras.mountAffiliations(client,user,visibilityPanel,selected,organisations);
      });
    };
  }
  async function refresh() {
    const stamp = ++generation;
    if (!config.enabled) { login(); return; }
    shell(route === 'profile' ? 'Your profile' : route === 'updates' ? 'Your email preferences' : 'Your account');
    node('p', 'Loading your account…', modal, {className:'account-loading',role:'status'});
    await getClient();
    const { data, error } = await bounded(client.auth.getUser());
    if (stamp !== generation) return;
    currentUser = error ? null : data.user;
    opener.textContent = 'My account';
    if (currentUser) {
      if (!window.MCHAccountExtras) { showUnavailable(); return; }
      const ready = await window.MCHAccountExtras.ensureEligible(client, currentUser, () => {
        if (stamp !== generation) return null;
        shell('Finish account setup');
        const actions = node('div', '', modal, { className: 'account-actions' });
        addSignOut(actions);
        return node('section', '', modal);
      }, ({emailChoicesSaved, optedIn} = {}) => {
        if (stamp !== generation) return;
        if (route === 'updates' && emailChoicesSaved) route = 'home';
        if (emailChoicesSaved && route === 'home') {
          setupReceipt = {
            userId: currentUser.id,
            message: optedIn ? 'Your email preferences are saved.' : 'Email preferences saved. Both email choices are off.'
          };
        }
        refresh().catch(showUnavailable);
      });
      if (stamp !== generation || !ready) return;
      if (route === 'profile') await profile(currentUser, stamp);
      else if (route === 'updates') await preferences(currentUser, stamp);
      else if (route === 'suggest') suggestion(currentUser);
      else await account(currentUser, stamp);
    }
    else {
      login();
      if (isReturn) node('p', 'The sign-in link could not be completed. Request a new email link or try signing in again in this browser.', modal, { role: 'status' });
    }
  }
  function cleanReturn() {
    isReturn = false;
    for (const key of ['code', 'error', 'error_code', 'error_description']) returnUrl.searchParams.delete(key);
    if (fragment.has('access_token') || fragment.has('error')) returnUrl.hash = '';
    window.history?.replaceState(null, '', returnUrl.pathname + returnUrl.search + returnUrl.hash);
  }
  if (config.enabled && isReturn) {
    dialog.showModal();
    if (returnUrl.searchParams.has('error') || fragment.has('error')) {
      cleanReturn(); login();
      node('p', 'Sign-in was cancelled or the link has expired. Please request a new link or try signing in again.', modal, { role: 'status' });
      const stamp = ++generation;
      getClient().then(() => {
        if (stamp !== generation) return;
        login(); node('p', 'Sign-in was cancelled or the link has expired. Please request a new link or try signing in again.', modal, { role: 'status' });
      }).catch(showUnavailable);
    } else refresh().then(cleanReturn).catch(() => { cleanReturn(); showUnavailable(); });
  }
  opener.addEventListener('pointerenter', () => { if(config.enabled)getClient().catch(() => {}); }, {once:true});
  opener.addEventListener('focus', () => { if(config.enabled)getClient().catch(() => {}); }, {once:true});
  const updatesOpener = document.getElementById('updatesBtn');
  const suggestionOpener = document.getElementById('openSubmitModal');
  let restoreFocus;
  function openAccount(nextRoute, trigger) {
    if (dialog.open) return;
    restoreFocus = trigger?.closest?.('.nav-more')?.querySelector('summary') ?? trigger;
    suggestFromAccount = false;
    route = nextRoute;
    const opening = refresh();
    dialog.showModal();
    opening.catch(showUnavailable);
  }
  updatesOpener?.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openAccount('updates', updatesOpener);
  });
  suggestionOpener?.addEventListener('click', () => openAccount('suggest', suggestionOpener));
  opener.addEventListener('click', () => openAccount('home', opener));
  if (!hasReturn && (updatesEntry || suggestionEntry || entryQuery.get('account') === '1')) {
    openAccount(route);
  }
  dialog.addEventListener('close', () => {
    generation++;
    restoreFocus?.focus();
    restoreFocus = null;
  });
  // Restore the returning-user label independently; never delay directory/map startup.
  let hasSavedSession = Boolean(client);
  try { hasSavedSession ||= Boolean(window.localStorage?.getItem('sb-zbhvwduyohpiiksyjqba-auth-token')); } catch { /* Storage may be unavailable. */ }
  if (config.enabled && !isReturn && hasSavedSession) setTimeout(() => {
    getClient().then(c => c.auth.getSession()).then(({ data }) => {
      opener.textContent = 'My account';
    }).catch(() => {});
  }, 0);
})();
