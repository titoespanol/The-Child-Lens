'use strict';
// Responsive enhancements for the exported homepage; keep the existing React content and lens effect.
(() => {
  function link(label, href) {
    const node = document.createElement('a'); node.textContent = label; node.href = href; return node;
  }
  function enhance() {
    const nav = document.querySelector('header.fixed.top-0 .tcl-top-menu') || (!document.body.classList.contains('hydrated') && document.querySelector('header .tcl-top-menu'));
    if (!nav) return;
    if (!document.body.classList.contains('tcl-mobile-home')) document.body.classList.add('tcl-mobile-home');
    // Hydration can replace the enhanced children while retaining the nav element.
    if (!nav.querySelector('.tcl-root-more')) {
      const updates = nav.querySelector('a[href*="updates=1"]');
      if (updates) updates.classList.add('tcl-root-updates');
      const explore = nav.querySelector('a[href="/map/"]');
      if (explore) {
        explore.setAttribute('aria-label', 'Explore the Ecosystem');
        const full = document.createElement('span'); full.className = 'tcl-full-label'; full.textContent = 'Explore the Ecosystem';
        const short = document.createElement('span'); short.className = 'tcl-short-label'; short.textContent = 'Explore';
        explore.replaceChildren(full, short);
      }
      const more = document.createElement('details'); more.className = 'tcl-root-more';
      const summary = document.createElement('summary'); summary.textContent = 'More';
      const menu = document.createElement('div'); menu.className = 'tcl-root-more-links';
      for (const [label, href] of [
        ['Get email updates', '/map/?updates=1'], ['Accessibility', '/map/accessibility.html'],
        ['Privacy', '/map/privacy.html'], ['Terms', '/map/terms.html'], ['Cookies', '/map/cookies.html'],
        ['Contact', 'mailto:team@thechildlens.com']
      ]) menu.append(link(label, href));
      more.append(summary, menu); nav.append(more);
      menu.addEventListener('click', () => { more.open = false; });
      document.addEventListener('keydown', event => { if (event.key === 'Escape' && more.open) { more.open = false; summary.focus(); } });
      document.addEventListener('click', event => { if (more.open && !more.contains(event.target)) more.open = false; });
    }
    const heading = document.querySelector('#hero-section h1') || [...document.querySelectorAll('h1')].find(item => item.getClientRects().length &&
      item.parentElement?.querySelector('button')?.textContent.trim() === 'Skip');
    if (heading && !heading.parentElement.querySelector('.tcl-mobile-hero-actions')) {
      heading.parentElement.classList.add('tcl-mobile-hero-target');
      const actions = document.createElement('nav'); actions.className = 'tcl-mobile-hero-actions'; actions.setAttribute('aria-label', 'Explore organisations');
      actions.append(link('Explore the map', '/map/'), link('Directory', '/directory/'));
      heading.parentElement.append(actions);
    }
    const frame = document.querySelector('iframe[title*="Location"]');
    if (frame && !document.querySelector('.tcl-mobile-location-link')) {
      frame.parentElement.classList.add('tcl-mobile-location-embed');
      const location = link('View location in Google Maps', 'https://www.google.com/maps/search/?api=1&query=Tech%20Barcelona%20Pier07%20Via%20Laietana%2026%20Barcelona');
      location.className = 'tcl-mobile-location-link'; frame.parentElement.after(location);
    }
  }
  new MutationObserver(enhance).observe(document.body, {childList: true, subtree: true});
  new MutationObserver(enhance).observe(document.body, {attributes: true, attributeFilter: ['class']});
  enhance();
})();
