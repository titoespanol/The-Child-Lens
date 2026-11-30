'use strict';
// Relationships belong on the full organisation profile, where there is room for context.
(() => {
  const section = document.querySelector('[data-organisation-affiliations]');
  if (!section) return;
  const id = section.dataset.organisationAffiliations;
  const base = 'https://zbhvwduyohpiiksyjqba.supabase.co';
  const apikey = 'sb_publishable_P_gC6PJRohYkXn1nMBGC4A_bHKkQmef';
  const status = section.querySelector('.profile-affiliations-status');
  const retry = document.createElement('button');
  retry.type = 'button'; retry.textContent = 'Try again'; retry.hidden = true;
  section.append(retry);
  async function load() {
    retry.hidden = true;
    if (status) status.textContent = 'Loading affiliations…';
    const query = new URLSearchParams({select: 'target_org_id,target_name,relationship',
      source_org_id: 'eq.' + id, review_status: 'in.(source_verified,curator_reviewed)',
      order: 'relationship.asc,target_name.asc'});
    const response = await fetch(`${base}/rest/v1/organisation_links?${query}`, {
      headers: {apikey}, signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new Error('Affiliations are unavailable.');
    const rows = await response.json();
    if (!Array.isArray(rows)) throw new Error('Invalid affiliations.');
    const list = document.createElement('ul');
    const taskforce = 'coalition-child-lens-taskforce-gb';
    for (const row of rows) {
      if (!row.target_name) continue;
      const item = document.createElement('li');
      item.append(row.target_org_id === taskforce ? 'Representatives are members of ' :
        id === taskforce && row.relationship === 'affiliated_with' ? 'Member representatives from: ' :
        row.relationship === 'part_of' ? 'Part of ' : 'Affiliated with ');
      const published = window.MCHProfilePaths?.[row.target_org_id];
      const label = document.createElement(published ? 'a' : 'span');
      label.textContent = row.target_name;
      if (published) label.href = published;
      item.append(label);
      list.append(item);
    }
    if (list.children.length) section.append(list);
    if (status) status.textContent = list.children.length ? '' : 'No affiliations listed yet.';
    section.hidden = false;
  }
  function refresh() {
    load().catch(() => {
      if (status) status.textContent = 'Couldn’t load affiliations. Try again.';
      retry.hidden = false;
    });
  }
  retry.addEventListener('click', refresh);
  refresh();
})();
