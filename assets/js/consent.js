/* TTCalc Cookie Consent & Analytics Opt-In
   ---------------------------------------------------------------------------
   TTCalc is 100% ad-free. Financial calculations run strictly in your local
   browser. This script manages anonymous Google Analytics 4 (GA4) consent
   strictly under an opt-in model.
   ------------------------------------------------------------------------- */
(function () {
  'use strict';

  var KEY = 'ttcalc_consent_v1';
  var state = null;
  var bar = null;

  // 'row' only when the server explicitly said so. Anything else — including a
  // missing attribute, which would mean the middleware did not run — is treated
  // as 'strict', so a failure here can only lose revenue, never consent.
  function region() {
    var el = document.documentElement;
    return (el && el.getAttribute('data-consent-region') === 'row') ? 'row' : 'strict';
  }

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }

  function persist(rec) {
    try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch (e) {}
  }

  function loadAds() {}

  function unloadAds() {}

  var SAFE_ANALYTICS_QUERY = new Set([
    'lang', 'embed', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'
  ]);

  function cleanPageLocation() {
    try {
      var u = new URL(window.location.href);
      var clean = new URLSearchParams();
      u.searchParams.forEach(function (val, key) {
        if (SAFE_ANALYTICS_QUERY.has(key)) clean.set(key, val);
      });
      var qs = clean.toString();
      return u.origin + u.pathname + (qs ? '?' + qs : '');
    } catch (e) {
      return window.location.origin + window.location.pathname;
    }
  }

  function loadAnalytics() {
    var id = window.__ttcalcGA;
    if (!id || window.__ttcalcGAReady) return;
    window.__ttcalcGAReady = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, { anonymize_ip: true, page_location: cleanPageLocation() });
  }

  function apply(rec) {
    if (!rec) return;
    // 100% ad-free - no ad network frames to load
    // loadAnalytics() reads __ttcalcGA inside, so calling it unconditionally
    // would fire GA on every page even with no id — the guard below is the point.
    if (rec.analytics) loadAnalytics();
  }

  function show() {
    if (!bar) return;
    bar.classList.add('is-open');
    document.documentElement.classList.add('consent-open');
  }

  function hide() {
    if (!bar) return;
    bar.classList.remove('is-open');
    document.documentElement.classList.remove('consent-open');
  }

  function build() {
    var el = document.createElement('div');
    el.className = 'consent-bar';
    el.id = 'consent-bar';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Cookie consent');
    // Wording has to match what actually happened: in opt-out ('row') regions,
    // anonymous GA4 starts on initial load with notice and reject reloads to stop it.
    var row = region() === 'row';
    var textKey = row ? 'consent.textRow' : 'consent.text';
    var text = row
      ? 'We use cookies strictly for anonymous GA4 traffic analytics (active with opt-out in your region; Cloudflare Web Analytics is cookie-less & zero-PII). 100% ad-free, 100% in-browser calculation — your product pricing & margins never leave your device.'
      : 'We use cookies strictly for anonymous GA4 traffic analytics (opt-in only in your region; Cloudflare Web Analytics is cookie-less & zero-PII). 100% ad-free, 100% in-browser calculation — your product pricing & margins never leave your device.';
    el.innerHTML =
      '<div class="consent-inner">' +
        '<p class="consent-text">' +
          '<span data-i18n="' + textKey + '">' + text + '</span> ' +
          '<a href="/privacy/" data-i18n="consent.privacy">Privacy Policy</a>' +
        '</p>' +
        '<div class="consent-actions">' +
          '<button type="button" class="consent-btn consent-btn--ghost" data-consent="reject" data-i18n="consent.reject">Reject non-essential</button>' +
          '<button type="button" class="consent-btn consent-btn--solid" data-consent="accept" data-i18n="consent.accept">Accept all</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(el);
    return el;
  }

  function choose(value) {
    var accept = value === 'accept';
    var hadAnalytics = !!(window.__ttcalcGAReady || (state && state.analytics === true));
    var rec = { ads: false, analytics: accept, ts: Date.now(), v: 2 };
    persist(rec);
    apply(rec);
    state = rec;
    hide();
    // GA4 cannot be un-loaded once its script has run, so switching from accept
    // (or initial row-region auto-start) to reject needs a reload to actually stop collection.
    if (!accept && hadAnalytics) window.location.reload();
  }

  function init() {
    bar = build();
    bar.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-consent]');
      if (btn) choose(btn.getAttribute('data-consent'));
    });

    // Footer / Privacy "Cookie settings" reopens the banner with the current choice intact.
    document.addEventListener('click', function (event) {
      var trigger = event.target.closest('[data-consent-open]');
      if (!trigger) return;
      event.preventDefault();
      if (window.ttcalcConsent && typeof window.ttcalcConsent.open === 'function') {
        window.ttcalcConsent.open();
      } else {
        show();
      }
    });

    state = read();
    if (state && typeof state.ads === 'boolean') { apply(state); return; }
    // No stored choice yet. In opt-out (row) regions, anonymous analytics starts now
    // and the banner serves as notice, with reject able to take it back down.
    // In strict regions (EU/UK), analytics remains strictly opt-in until explicit consent.
    if (region() === 'row') {
      apply({ ads: false, analytics: true, ts: Date.now(), v: 2, default: true });
    }
    show();
  }

  window.ttcalcConsent = {
    get: function () { return state; },
    open: function () { show(); },
    clear: function () { try { localStorage.removeItem(KEY); } catch (e) {} state = null; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
