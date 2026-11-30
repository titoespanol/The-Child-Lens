'use strict';
// Relationships belong on the full organisation profile, where there is room for context.
(() => {
  const section = document.querySelector('[data-organisation-affiliations]');
  if (!section) return;
  const id = section.dataset.organisationAffiliations;
  const base = 'https://zbhvwduyohpiiksyjqba.supabase.co';
  const apikey = 'sb_publishable_P_gC6PJRohYkXn1nMBGC4A_bHKkQmef';
  async function load() {
    const query = new URLSearchParams({select: 'target_org_id,target_name,relationship',
      source_org_id: 'eq.' + id, review_status: 'in.(source_verified,curator_reviewed)',
      order: 'relationship.asc,target_name.asc'});
    const response = await fetch(`${base}/rest/v1/organisation_links?${query}`, {
      headers: {apikey}, signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new Error('Affiliations are unavailable.');
    const rows = await response.json();
    if (!Array.isArray(rows) || !rows.length) return;
    const list = document.createElement('ul');
    const taskforce = 'coalition-child-lens-taskforce-gb';
    for (const row of rows) {
      if (!row.target_name) continue;
      const item = document.createElement('li');
      item.append(row.target_org_id === taskforce ? 'Representatives are members of ' :
        id === taskforce && row.relationship === 'affiliated_with' ? 'Member representatives from: ' :
        row.relationship === 'part_of' ? 'Part of ' : 'Affiliated with ');
      const published = typeof row.target_org_id === 'string' && /^[a-z0-9][a-z0-9_-]*$/.test(row.target_org_id);
      const label = document.createElement(published ? 'a' : 'span');
      label.textContent = row.target_name;
      if (published) label.href = window.MCHProfilePaths?.[row.target_org_id] || '/map/organisations/' + encodeURIComponent(row.target_org_id) + '/';
      item.append(label);
      list.append(item);
    }
    if (list.children.length) { section.append(list); section.hidden = false; }
  }
  load().catch(() => {});
})();
