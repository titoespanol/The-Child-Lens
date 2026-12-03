'use strict';
(() => {
  const identity = document.querySelector('[data-profile-identity]');
  if (!identity) return;
  const org = {id: identity.dataset.profileIdentity, name: identity.dataset.profileName,
    logo_enabled: identity.dataset.logoEnabled === 'true'};
  const logo = window.MCHOrganisationLogos?.badge(org);
  if (logo) identity.querySelector('[data-profile-logo]').replaceChildren(logo);
  const copy = document.querySelector('.profile-copy-link');
  const status = document.querySelector('.profile-copy-status');
  copy?.addEventListener('click', async () => {
    const url = document.querySelector('link[rel="canonical"]').href;
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = 'Link copied';
      window.MCHMeasure?.('listing_link_copy');
    } catch {
      status.replaceChildren(document.createTextNode('Could not copy automatically. Copy the selected link: '));
      const field = document.createElement('input');
      field.readOnly = true; field.value = url;
      field.setAttribute('aria-label', 'Company page link');
      status.append(field); field.focus(); field.select();
    }
  });
})();
