'use strict';
// The URL selects the view. The signed-in account supplies the saved listings.
(() => {
  const results = document.getElementById('results');
  const profile = document.querySelector('[data-profile-identity]');
  if (!results && !profile) return;

  let client;
  let user = null;
  let state = 'checking';
  let revision = 0;
  let ids = new Set();
  let failedSave = false;
  let showing = new URLSearchParams(location.search).get('saved') === '1';
  const busy = new Set();
  const make = (tag, text, attrs = {}) => {
    const element = document.createElement(tag);
    element.textContent = text;
    return Object.assign(element, attrs);
  };

  const toolbar = make('div', '', { className: 'saved-list-toolbar' });
  const heading = make('h2', 'Saved organisations', { hidden: true });
  const toggle = make('button', '', { type: 'button', className: 'saved-toggle' });
  toggle.setAttribute('aria-controls', 'results');
  toolbar.append(heading, toggle);

  const empty = make('div', '', { className: 'empty-state saved-list-empty', hidden: true });
  const emptyText = make('p', '');
  const signInButton = make('button', 'Sign in', { type: 'button', className: 'btn-primary', hidden: true });
  empty.append(emptyText, signInButton);

  const problem = make('div', '', { className: 'saved-list-problem', hidden: true });
  const problemText = make('p', '');
  const retry = make('button', 'Reload saved list', { type: 'button', className: 'btn-secondary' });
  problem.append(problemText, retry);

  const announcement = make('p', '', { className: 'sr-only' });
  announcement.setAttribute('role', 'status');
  const profileButton = profile && make('button', '', {type:'button', className:'profile-save-button'});
  if (profile) {
    document.querySelector('.profile-actions').append(profileButton);
    document.querySelector('.profile-actions').after(announcement, problem);
    profileButton.addEventListener('click', () => save(profile.dataset.profileIdentity, profile.dataset.profileName, profileButton));
  } else results.before(toolbar, empty, problem, announcement);

  function signIn() {
    const account = document.getElementById('authBtn');
    if (account) account.click();
    else location.assign('/map/?account=1&organisation=' + encodeURIComponent(window.MCHOrganisationDisplay.reference(profile.dataset.profileIdentity)));
  }
  signInButton.addEventListener('click', signIn);

  function paint() {
    if (profile) {
      const saved = ids.has(profile.dataset.profileIdentity);
      profileButton.textContent = saved ? 'Remove from saved' : 'Save organisation';
      profileButton.setAttribute('aria-label', saved ? `Remove ${profile.dataset.profileName} from saved organisations` : `Save ${profile.dataset.profileName}${user ? '' : ' (sign in)'}`);
      profileButton.setAttribute('aria-disabled', String(state === 'checking' || state === 'unavailable' || Boolean(user) && (state !== 'ready' || failedSave || busy.has(profile.dataset.profileIdentity))));
      problem.hidden = !['error','unavailable'].includes(state) && !failedSave;
      problemText.textContent = failedSave ? 'Couldn’t confirm that change. Reload your saved list to check.' : state === 'error' ? 'Couldn’t load your saved list.' : state === 'unavailable' ? 'Couldn’t connect to your account. Try again.' : '';
      return;
    }
    heading.hidden = !showing;
    toggle.textContent = showing ? 'Browse Directory' : 'Saved organisations';
    results.querySelectorAll(':scope > .card, :scope > .empty-state').forEach(item => { item.hidden = showing; });

    let visible = 0;
    for (const card of results.querySelectorAll('.entry')) {
      const id = card.id.replace(/^card-/, '');
      const name = card.querySelector('.name')?.textContent?.trim();
      if (!id || !name) continue;
      const saved = ids.has(id);
      card.hidden = showing && (state !== 'ready' || !saved);
      if (!card.hidden) visible++;
    }

    problem.hidden = state !== 'error' && !failedSave;
    problemText.textContent = failedSave ? 'Couldn’t confirm that change. Reload your saved list to check.'
      : state === 'error' ? 'Couldn’t load your saved list.' : '';
    signInButton.hidden = state !== 'guest';
    if (!showing || state === 'error' || (state === 'ready' && visible)) {
      empty.hidden = true;
      emptyText.textContent = '';
      return;
    }
    empty.hidden = false;
    const filters = window.MCHOrganisationModel.fromSearch(location.search);
    emptyText.textContent = state === 'guest' ? 'Sign in to see your saved organisations.'
      : state === 'unavailable' ? 'Can’t connect to your account. Refresh to try again.'
      : state !== 'ready' || ids.size && results.querySelector(':scope > .card') ? 'Loading saved organisations…'
      : !ids.size ? 'Nothing saved yet. Open a listing in the Directory and choose Save.'
      : window.MCHOrganisationModel.toSearch(filters).size ? 'No saved organisations match these filters.'
      : 'Your saved listings aren’t available in the Directory right now.';
  }

  async function load(nextUser) {
    const stamp = ++revision;
    user = nextUser;
    ids = new Set();
    busy.clear();
    failedSave = false;
    state = user ? 'loading' : 'guest';
    paint();
    if (!user) return;
    try {
      const result = await client.from('member_saved_organisations').select('organisation_id')
        .eq('user_id', user.id).abortSignal(AbortSignal.timeout(8000));
      if (stamp !== revision) return;
      if (result.error) throw result.error;
      ids = new Set((result.data || []).map(row => String(row.organisation_id)));
      state = 'ready';
    } catch {
      if (stamp !== revision) return;
      state = 'error';
    }
    paint();
  }

  async function save(id, name, button) {
    if (button.getAttribute('aria-disabled') === 'true') return;
    if (!user) { signIn(); return; }

    const stamp = revision;
    const requested = !ids.has(id);
    busy.add(id);
    paint();
    try {
      const result = await client.rpc('set_saved_organisation', { p_org: id, p_saved: requested })
        .abortSignal(AbortSignal.timeout(10000));
      if (stamp !== revision) return;
      if (result.error) throw result.error;
      if (requested) ids.add(id);
      else ids.delete(id);
      const focusNext = !profile && showing && !requested && document.activeElement === button;
      if (focusNext) {
        paint();
        (results.querySelector('.entry:not([hidden]) [data-bookmark]') || toggle).focus();
      }
      announcement.textContent = requested ? `Saved ${name}.` : `Removed ${name} from saved organisations.`;
    } catch {
      if (stamp !== revision) return;
      failedSave = true;
      announcement.textContent = 'Couldn’t confirm that change.';
    } finally {
      if (stamp === revision) {
        busy.delete(id);
        paint();
      }
    }
  }

  toggle.addEventListener('click', () => {
    showing = !showing;
    const url = new URL(location.href);
    if (showing) url.searchParams.set('saved', '1');
    else url.searchParams.delete('saved');
    history.replaceState(null, '', url);
    paint();
  });
  retry.addEventListener('click', async () => {
    const restoreFocus = document.activeElement === retry;
    if (state === 'unavailable') await start();
    else await load(user);
    if (restoreFocus && document.activeElement === document.body) (problem.hidden ? (profileButton || toggle) : retry).focus();
  });
  if (results) new MutationObserver(paint).observe(results, { childList: true });
  paint();

  async function start() {
    try {
      if (window.MCHAccountClient) client = await window.MCHAccountClient.getClient();
      else {
        const model = window.MCHOrganisationModel;
        client = window.supabase.createClient(model.SUPABASE_URL, model.SUPABASE_ANON_KEY);
      }
      const stamp = revision;
      client.auth.onAuthStateChange((event, session) => {
        if (event !== 'SIGNED_OUT' && session?.user?.id === user?.id) return;
        const change = ++revision;
        user = null;
        ids.clear();
        state = 'checking';
        paint();
        setTimeout(() => {
          if (change === revision) load(session?.user || null);
        }, 0);
      });
      const result = await client.auth.getUser();
      if (revision === stamp) await load(result.error ? null : result.data?.user || null);
    } catch {
      state = 'unavailable';
      paint();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
