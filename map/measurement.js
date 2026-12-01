'use strict';
(() => {
  const gaId = 'G-QLRVCZBDF1';
  const key = 'mch-optional-measurement-v3-' + gaId;
  const profile = /^\/map\/organisations\/[a-z0-9_-]+\/$/.test(location.pathname);
  const settings = location.pathname === '/map/cookies.html';
  const discovery = ['/map/', '/map/index.html', '/directory', '/directory/', '/map/directory.html'].includes(location.pathname);
  const sitePages = new Set(['/','/index.html','/about/','/about/index.html','/design-system/','/design-system/index.html',
    '/map/team.html','/map/network.html','/map/about.html','/map/accessibility.html','/map/terms.html','/map/privacy.html','/map/contribute.html']);
  if (!['thechildlens.com', 'www.thechildlens.com'].includes(location.hostname)) return;
  if (!profile && !settings && !discovery && !sitePages.has(location.pathname)) return;
  const canonical = location.origin + location.pathname;
  function readChoice() {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  let allowed = readChoice() === 'yes';
  let started = false;
  const clarityId = 'zmg56ajjde';
  function startClarity() {
    // Record public reading pages only; account, search and auth flows stay outside recordings.
    const readingPage = ['/', '/index.html', '/about/', '/about/index.html'].includes(location.pathname) || profile;
    if (!readingPage || location.search || location.hash) return;
    const mask = () => { if (document.documentElement.getAttribute('data-clarity-mask') !== 'true') document.documentElement.setAttribute('data-clarity-mask', 'true'); };
    mask();
    new MutationObserver(mask).observe(document.documentElement, {attributes:true, attributeFilter:['data-clarity-mask']});
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    window.clarity('consentv2', {analytics_Storage: 'granted', ad_Storage: 'denied'});
    script('https://www.clarity.ms/tag/' + clarityId);
  }
  function script(url) {
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = url;
    document.head.append(tag);
  }
  function start() {
    if (!allowed || started || settings) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'});
    window.gtag('js', new Date());
    window.gtag('config', gaId, {page_location: canonical, page_referrer: '', send_page_view: false,
      allow_google_signals: false, allow_ad_personalization_signals: false});
    window.gtag('event', 'page_view', {page_location: canonical, page_referrer: ''});
    script('https://www.googletagmanager.com/gtag/js?id=' + gaId);
    startClarity();
  }
  const events = new Set(['map_pin_open','map_search','map_filter','profile_open','source_open',
    'website_open','profile_to_map','listing_link_copy','fit_map']);
  window.MCHMeasure = name => {
    if (!allowed || !events.has(name)) return;
    window.gtag?.('event', name, {page_location: canonical, page_referrer: ''});
  };
  document.addEventListener('click', e => {
    const target = e.target.closest('[data-usage], #fitMap, .legend-item[data-type]');
    if (target) window.MCHMeasure(target.dataset.usage || (target.id === 'fitMap' ? 'fit_map' : 'map_filter'));
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'search' && e.target.value.trim()) window.MCHMeasure('map_search');
    if (['country','type','stage','technology','focus'].includes(e.target.id)) window.MCHMeasure('map_filter');
  });
  function revoke() {
    window['ga-disable-' + gaId] = true;
    window.gtag?.('consent', 'update', {analytics_storage:'denied'});
    window.clarity?.('consentv2', {analytics_Storage:'denied', ad_Storage:'denied'});
    for (const pair of document.cookie.split(';')) {
      const name = pair.split('=')[0].trim();
      if (!/^(_ga($|_)|_clck$|_clsk$)/.test(name)) continue;
      for (const domain of ['', ';domain=thechildlens.com', ';domain=' + location.hostname]) {
        document.cookie = name + '=;max-age=0;path=/' + domain;
      }
    }
  }
  const panel = document.createElement('section');
  panel.className = 'measurement-choice';
  panel.setAttribute('aria-label', 'Cookie choices');
  const heading = document.createElement('strong');
  heading.className = 'measurement-choice-title';
  heading.textContent = 'Cookies';
  const message = document.createElement('p');
  message.textContent = 'We use analytics cookies to understand visits and page interactions. You can accept or reject them.';
  const notice = document.createElement('a');
  notice.href = '/map/cookies.html';
  notice.textContent = 'Learn about how we use Cookies';
  const content = document.createElement('div');
  content.className = 'measurement-choice-content';
  content.append(heading, message);
  const actions = document.createElement('div');
  actions.className = 'measurement-choice-actions';
  panel.append(content, actions);
  for (const [label, choice] of [['Accept cookies','yes'], ['Reject cookies','no']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => {
      try { localStorage.setItem(key, choice); } catch {}
      allowed = choice === 'yes';
      if (allowed) start();
      else revoke();
      render(choice);
    });
    actions.append(button);
  }
  actions.append(notice);
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  function render(choice) {
    panel.hidden = !settings && ['yes','no'].includes(choice);
  status.textContent = choice === 'yes' ? 'Optional cookies are allowed.' : 'Optional cookies are off.';
  }
  if (settings) {
    document.getElementById('measurement-settings').append(status, panel);
    notice.remove();
  } else {
    const mount = () => { if (!panel.isConnected) document.body.append(panel); };
    mount();
    // The exported homepage hydrates after deferred scripts and replaces body children.
    new MutationObserver(mount).observe(document.body, {childList: true});
  }
  render(readChoice());
  start();
  window.addEventListener('pageshow', e => {
    if (e.persisted && allowed !== (readChoice() === 'yes')) location.reload();
  });
  window.addEventListener('storage', e => {
    if (e.key !== key && e.key !== null) return;
    const wasStarted = started;
    allowed = readChoice() === 'yes';
    if (!allowed && wasStarted) {
      revoke();
      location.reload();
      return;
    }
    render(readChoice());
    start();
  });
})();
