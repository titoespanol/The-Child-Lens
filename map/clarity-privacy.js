'use strict';
// Keep Clarity's raw recordings inside the browser until URLs have been sanitised.
(() => {
  const privateKeys = /^(account|updates|suggest|memberSuggestion|review|saved|code|error|token|token_hash|access_token|refresh_token|state)$/i;
  const privateControls = '#authBtn,#updatesBtn,#openSubmitModal,.saved-toggle,.profile-save-button,[data-account-route]';
  let blocked = false;
  let started = false;
  let permitted = () => false;

  function privateView() {
    const url = new URL(location.href);
    return [...url.searchParams.keys()].some(key => privateKeys.test(key)) ||
      /(?:access_token|refresh_token|token_hash|error|code)=/i.test(url.hash) ||
      Boolean(document.querySelector('#authModal[open],#submitModal[open]'));
  }
  function block() {
    if (blocked) return;
    blocked = true;
    // Stop before account content is rendered; the upload gate also discards buffered data.
    if (typeof window.clarity === 'function') window.clarity('stop');
  }
  function safeString(value) {
    if (/^(?:href=)?(?:mailto:|tel:)/i.test(value)) return value.replace(/((?:mailto:|tel:)).*/i, '$1');
    // Clarity stores page, referrer, resource and clicked URLs in several payload sections.
    // Strip every query/fragment, including relative href attributes, without changing the app URL.
    if (/^#[a-f0-9]{3,8}$/i.test(value)) return value;
    return value.replace(/(?:https?:\/\/|\/\/)[^\s"'<>)]*/gi, raw => raw.split(/[?#]/)[0])
      .replace(/(^|(?:href|src|action)=|url\()((?:\/|\.{1,2}\/|\?|#)[^\s"'<>)]*)/gi, (_, prefix, raw) => prefix + raw.split(/[?#]/)[0]);
  }
  function sanitise(value) {
    if (typeof value === 'string') return safeString(value);
    if (Array.isArray(value)) return value.map(sanitise);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, sanitise(item)]));
    return value;
  }
  function upload(endpoint, payload) {
    if (blocked || !permitted() || privateView()) return;
    let body;
    try { body = JSON.stringify(sanitise(JSON.parse(payload))); } catch { return; }
    // Never use the SDK's compressed/beacon path: every upload goes through the same gate.
    fetch(endpoint, {method:'POST', body, mode:'cors', credentials:'omit', referrerPolicy:'no-referrer',
      headers:{'Content-Type':'text/plain;charset=UTF-8'}, keepalive:body.length < 60000}).catch(() => {});
  }
  function configure(config) {
    const endpoint = new URL(config.upload);
    if (endpoint.protocol !== 'https:' || !endpoint.hostname.endsWith('.clarity.ms') ||
        endpoint.pathname !== '/collect' || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) throw new Error('Unsupported recording destination');
    config.upload = payload => upload(endpoint.href, payload);
    config.fallback = null;
    config.report = null;
    config.diagnostics = false;
    config.fraud = false;
    config.content = false;
    config.mask = ['html'];
    config.unmask = [];
    config.cookies = [];
  }
  function start({projectId, allowed}) {
    permitted = allowed;
    if (started || blocked || !permitted() || privateView()) return;
    if (!/^[a-z0-9]+$/.test(projectId) || window.clarity?.v) { block(); return; }
    started = true;
    const mask = () => { if (document.documentElement.getAttribute('data-clarity-mask') !== 'true') document.documentElement.setAttribute('data-clarity-mask','true'); };
    mask();
    new MutationObserver(mask).observe(document.documentElement,{attributes:true,attributeFilter:['data-clarity-mask']});
    window.clarity = function (...args) {
      // Loader metadata callbacks can create advertising pixels outside our upload gate.
      if (args[0] === 'metadata') return;
      if (args[0] === 'start') {
        try { configure(args[1]); } catch { block(); return; }
      }
      (window.clarity.q = window.clarity.q || []).push(args);
    };
    window.clarity('consentv2',{analytics_Storage:'granted',ad_Storage:'denied'});
    const tag = document.createElement('script');
    tag.async = true; tag.referrerPolicy = 'no-referrer';
    // Use the SDK directly; the remote tag loader can add ungated advertising pixels.
    window.clarity('start', {projectId, upload:'https://j.clarity.ms/collect', track:false, content:false});
    tag.src = 'https://scripts.clarity.ms/0.8.77/clarity.js';
    document.head.append(tag);
  }
  document.addEventListener('click', event => { if (event.target.closest?.(privateControls)) block(); }, true);
  document.addEventListener('mch:private-view', block);
  new MutationObserver(records => {
    if (records.some(record => record.type === 'attributes' && record.target.id === 'authModal') || privateView()) block();
  }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
  for (const method of ['pushState','replaceState']) {
    const original = history[method];
    history[method] = function (state, title, next) {
      if (next != null) {
        const url = new URL(next,location.href);
        if ([...url.searchParams.keys()].some(key => privateKeys.test(key))) block();
      }
      return original.apply(this,arguments);
    };
  }
  window.addEventListener('popstate', () => { if (privateView()) block(); });
  window.addEventListener('hashchange', () => { if (privateView()) block(); });
  window.MCHClarityPrivacy = Object.freeze({start,block,event(name) {
    if (started && !blocked && permitted() && !privateView()) window.clarity?.('event',name);
  }});
})();
