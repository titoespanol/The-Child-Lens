'use strict';
// Public names and URL references are separate from database identifiers.
(() => {
  const names = window.MCHOrganisationNames || {};
  const paths = window.MCHProfilePaths || {};
  const references = new Map(Object.entries(paths).map(([id, path]) => [id, path.split('/').filter(Boolean).pop()]));
  const ids = new Map([...references].map(([id, reference]) => [reference, id]));
  function idFor(value) { return ids.get(String(value)) || String(value || ''); }
  function reference(value) { const id = idFor(value); return references.get(id) || id; }
  function name(value, fallback = 'Organisation name unavailable') { return names[idFor(value)] || fallback; }
  function companyPath(value) { return paths[idFor(value)] || null; }
  const labels = {source_verified:'Details reviewed',curator_reviewed:'Details reviewed',needs_review:'Details need checking',
    pending:'Awaiting review',needs_info:'Waiting for information',public_affiliations:'Public affiliations',
    possible_duplicates:'Possible duplicates',organisation_suggestions:'Organisation suggestions',
    organisation_id:'Organisation',org_id:'Organisation',related_org_id:'Related organisation',
    funded_by:'Funding',accelerated_by:'Accelerators',spun_out_of:'Originating organisations',round_details:'Funding rounds'};
  function label(value) {
    if (typeof value !== 'string') return value;
    if (names[value]) return names[value];
    if (labels[value]) return labels[value];
    if (/^(?:seed|kidsx|i4kids|research|hospital|coalition|institution|charity|health-board)-[a-z0-9_-]+$/i.test(value) ||
      /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) return 'Name unavailable';
    if (/^[a-z]+(?:_[a-z]+)+$/.test(value)) return value.replaceAll('_',' ').replace(/^./, letter=>letter.toUpperCase());
    return value;
  }
  function details(value) {
    if (Array.isArray(value)) return value.map(details);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).flatMap(([rawKey, item]) => {
      const key = rawKey.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase();
      if (/(?:^|_)(?:org|organisation|organization)_id$/.test(key)) return [[labels[key] || 'Organisation', name(item)]];
      if (key === 'id' || /(?:_ids?|_token|_key)$/.test(key) || /^(?:sourceUrl|sourceType|source_url|source_type|source|review_status)$/.test(key)) return [];
      return [[label(key), details(item)]];
    }));
    return label(value);
  }
  function snapshot(value) {
    try { return JSON.stringify(details(JSON.parse(value)), null, 2); }
    catch { return label(value); }
  }
  window.MCHOrganisationDisplay = Object.freeze({idFor,reference,name,companyPath,label,details,snapshot});
  // Preserve old links while presenting named references in the address bar.
  const url = new URL(location.href);
  let changed = false;
  for (const key of ['org','organisation','group']) {
    if (!url.searchParams.has(key)) continue;
    const before = url.searchParams.get(key);
    const after = before.split(',').map(reference).join(',');
    if (after !== before) { url.searchParams.set(key, after); changed = true; }
  }
  if (changed) history.replaceState(null, '', url);
})();
