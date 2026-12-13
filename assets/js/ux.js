// ux.js — deng/fbatools shared UX
// Copy results + hero stats count-up + scroll reveal + FAQ accordion
(function () {
  'use strict';

  // Immediately tag document if loaded in iframe embed mode (?embed=1)
  if (/[?&]embed=1/.test(window.location.search)) {
    document.documentElement.classList.add('embed-mode');
  }

  // Panel copy built in JS goes through the shared dictionary when it is
  // available (i18n.js loads before this file).
  function T(key, fallback) { return window.ttcalcT ? window.ttcalcT(key, fallback) : fallback; }

  // ---- Copy all calc-result-rows ----
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  function doCopy(btn) {
    var results = btn.closest('.calc-results');
    if (!results) return;
    var rows = results.querySelectorAll('.calc-result-row');
    var lines = [];
    rows.forEach(function (r) {
      var l = r.querySelector('.lbl'), v = r.querySelector('.val');
      if (!l || !v) {
        var spans = r.querySelectorAll('span');
        if (spans.length >= 2) { l = spans[0]; v = spans[1]; }
      }
      var lt = l ? l.textContent.trim() : '', vt = v ? v.textContent.trim() : '';
      if (lt || vt) lines.push(lt + '\t' + vt);
    });
    var text = lines.join('\n');
    var done = function () {
      if (window.ttcalcTrackEvent) window.ttcalcTrackEvent('copy_results');
      var orig = btn.textContent;
      btn.textContent = T('ui.copied', 'Copied');
      btn.classList.add('copied');
      setTimeout(function () { btn.textContent = orig; btn.classList.remove('copied'); }, 2000);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text); done(); });
    } else { fallbackCopy(text); done(); }
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.copy-results-btn, [data-copy-results]');
    if (btn) { e.preventDefault(); doCopy(btn); }
  });

  // Deep-conversion interest in the rate changelog (our moat asset).
  document.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('a[href*="/rate-updates/"]') : null;
    if (link && window.ttcalcTrackEvent) window.ttcalcTrackEvent('rate_updates_click');
  });

  // C1: never show a silent $0.00 stack - warn when the sale price is empty or zero.
  function initSaleGuard() {
    var input = document.getElementById('salePrice') || document.getElementById('sale');
    var panel = document.querySelector('.calc-results');
    if (!input || !panel) return;
    var warn = document.createElement('p');
    warn.className = 'calc-warning';
    warn.textContent = T('calc.warn.enterSalePrice', 'Enter a sale price to see fees.');
    warn.style.display = 'none';
    var head = panel.querySelector('.calc-results-head');
    if (head && head.nextSibling) { panel.insertBefore(warn, head.nextSibling); }
    else { panel.insertBefore(warn, panel.firstChild); }
    function check() {
      var v = parseFloat(input.value);
      var empty = input.value.trim() === '' || isNaN(v) || v <= 0;
      warn.style.display = empty ? '' : 'none';
    }
    input.addEventListener('input', check);
    input.addEventListener('change', check);
    check();
    // workspace.js fills inputs from the URL after this point; re-check once.
    setTimeout(check, 350);
    // This node is created here, so i18n's DOM pass can never reach it.
    document.addEventListener('ttcalc:langchange', function () {
      warn.textContent = T('calc.warn.enterSalePrice', 'Enter a sale price to see fees.');
    });
  }

  // ---- Hero stats count-up ----
  function animateCount(el, target, duration) {
    var start = 0;
    var startTime = null;
    function step(ts) {
      if (!startTime) startTime = ts;
      var progress = Math.min((ts - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = Math.round(start + (target - start) * eased);
      el.textContent = current;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  }

  function initCountUp() {
    var stats = document.querySelectorAll('.hero-stat .n[data-count]');
    if (!stats.length) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var target = parseInt(el.getAttribute('data-count'), 10);
          if (!isNaN(target) && target > 0) {
            animateCount(el, target, 1200);
          }
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    stats.forEach(function (s) { observer.observe(s); });
  }

  // ---- Scroll-triggered reveal ----
  function initScrollReveal() {
    var els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { observer.observe(el); });
  }

  // ---- Numeric micro-roll feedback (after synchronous textContent update) ----
  window.ttcalcRollValue = function (el, delta) {
    if (!el || typeof el.animate !== 'function') return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el._ttAnim && typeof el._ttAnim.cancel === 'function') {
      try { el._ttAnim.cancel(); } catch (e) {}
    }
    var offset = (typeof delta === 'number' && delta < 0) ? '-4px' : '4px';
    try {
      el._ttAnim = el.animate(
        [
          { opacity: 0.55, transform: 'translateY(' + offset + ')' },
          { opacity: 1, transform: 'translateY(0)' }
        ],
        {
          duration: 190,
          easing: 'cubic-bezier(0.23, 1, 0.32, 1)'
        }
      );
    } catch (e) {}
  };

  // ---- FAQ accordion smooth height animation ----
  function initFaqAccordion() {
    var faqContainers = document.querySelectorAll('.faq, .faq-v3, .faq-list');
    faqContainers.forEach(function (faq) {
      var answers = faq.querySelectorAll('details > .answer, details > p');
      answers.forEach(function (answer) {
        if (answer.parentElement.querySelector('.faq-animate')) return;
        var wrapper = document.createElement('div');
        wrapper.className = 'faq-animate';
        answer.parentNode.insertBefore(wrapper, answer);
        wrapper.appendChild(answer);
      });
    });
  }

  // ---- GPU-composited sliding nav underline & segmented preset capsules ----
  function initSlidingIndicators() {
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    // 1. Desktop primary nav hover underline
    var nav = document.querySelector('.main-nav');
    var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (nav && canHover) {
      var navIndicator = nav.querySelector('.nav-pill-indicator');
      if (!navIndicator) {
        navIndicator = document.createElement('span');
        navIndicator.className = 'nav-pill-indicator';
        navIndicator.setAttribute('aria-hidden', 'true');
        nav.appendChild(navIndicator);
      }
      var navLinks = Array.prototype.slice.call(nav.querySelectorAll('a:not(.nav-cta)'));
      var hoveredNavLink = null;
      var moveNavIndicator = function (target) {
        if (!navLinks.length) {
          navIndicator.style.opacity = '0';
          return;
        }
        var el = target || nav.querySelector('a[aria-current="page"]:not(.nav-cta), a.active:not(.nav-cta)');
        if (!el || !el.offsetWidth) {
          navIndicator.style.opacity = '0';
          return;
        }
        navIndicator.style.opacity = '1';
        navIndicator.style.transform = 'translate3d(' + el.offsetLeft + 'px, ' + (el.offsetTop + el.offsetHeight - 2) + 'px, 0) scaleX(' + el.offsetWidth + ')';
      };
      navLinks.forEach(function (link) {
        link.addEventListener('mouseenter', function () {
          hoveredNavLink = link;
          moveNavIndicator(link);
        });
        link.addEventListener('focusin', function () {
          hoveredNavLink = link;
          moveNavIndicator(link);
        });
      });
      nav.addEventListener('mouseleave', function () {
        hoveredNavLink = null;
        moveNavIndicator(null);
      });
      nav.addEventListener('focusout', function (e) {
        if (!e.relatedTarget || !nav.contains(e.relatedTarget)) {
          hoveredNavLink = null;
          moveNavIndicator(null);
        }
      });
      document.addEventListener('ttcalc:langchange', function () {
        requestAnimationFrame(function () { moveNavIndicator(hoveredNavLink); });
      });
      window.addEventListener('resize', function () {
        requestAnimationFrame(function () { moveNavIndicator(hoveredNavLink); });
      });
      requestAnimationFrame(function () { moveNavIndicator(null); });
    }

    // 2. Segmented preset sliders (#bfcmPresets & #batchBfcmPresets)
    [
      { id: 'bfcmPresets', btnSel: '.preset-pill' },
      { id: 'batchBfcmPresets', btnSel: '.btn-bfcm-stress' }
    ].forEach(function (cfg) {
      var container = document.getElementById(cfg.id);
      if (!container) return;
      var slider = container.querySelector('.preset-slider');
      if (!slider) {
        slider = document.createElement('span');
        slider.className = 'preset-slider';
        slider.setAttribute('aria-hidden', 'true');
        container.insertBefore(slider, container.firstChild);
      }
      var rafPending = 0;
      var setHasSlider = function (flag) {
        if (container.classList.contains('has-slider') !== flag) {
          container.classList.toggle('has-slider', flag);
        }
      };
      var syncSlider = function () {
        rafPending = 0;
        var btns = Array.prototype.slice.call(container.querySelectorAll(cfg.btnSel));
        if (!btns.length) {
          setHasSlider(false);
          slider.style.opacity = '0';
          return;
        }
        var firstTop = btns[0].offsetTop;
        var lastTop = btns[btns.length - 1].offsetTop;
        if (Math.abs(firstTop - lastTop) > 4) {
          setHasSlider(false);
          slider.style.opacity = '0';
          return;
        }
        var active = container.querySelector(cfg.btnSel + '.active');
        if (!active || !active.offsetWidth) {
          setHasSlider(false);
          slider.style.opacity = '0';
          return;
        }
        setHasSlider(true);
        var cw = container.clientWidth;
        var ch = container.clientHeight;
        var top = active.offsetTop;
        var left = active.offsetLeft;
        var right = Math.max(0, cw - (left + active.offsetWidth));
        var bottom = Math.max(0, ch - (top + active.offsetHeight));
        slider.style.opacity = '1';
        slider.style.clipPath = 'inset(' + top + 'px ' + right + 'px ' + bottom + 'px ' + left + 'px round 4px)';
      };
      var scheduleSync = function () {
        if (!rafPending) {
          rafPending = requestAnimationFrame(syncSlider);
        }
      };

      if (typeof MutationObserver === 'function') {
        var obs = new MutationObserver(function (mutations) {
          var childChanged = mutations.some(function (m) { return m.target !== container; });
          if (childChanged) scheduleSync();
        });
        obs.observe(container, { subtree: true, attributes: true, attributeFilter: ['class'] });
      }
      container.addEventListener('click', scheduleSync);
      document.addEventListener('ttcalc:langchange', scheduleSync);
      window.addEventListener('resize', scheduleSync);
      syncSlider();
      scheduleSync();
    });
  }

  // ---- Cross-site funnel ----
  // ---- Field names that mean the same thing on different tool pages ----
  // Shared with workspace.js so saved products expand the same way links do.
  // Allow-list only: anything not listed here is dropped, which keeps utm_*
  // (used by crossSource) out of the next URL.
  window.TTCALC_CARRY_GROUPS = [
    ['salePrice', 'sale'],
    ['creatorRate', 'creator'],
    ['cogs'], ['category'], ['fbtTier'], ['fbtUnits'],
    ['returnRate'], ['returnHandlingFee'], ['resellRate'],
    ['ship'], ['shipAmz'], ['shipTts'],
    ['ads'], ['adsAmz'], ['adsTts'],
    ['roas'], ['monthlyUnits'], ['inboundShip'], ['storageFee'],
    ['amzFulfillRate'], ['amzRefRate'], ['amzPlacement'], ['amzLowInv'], ['amzFuelPct']
  ];
  var CARRY_GROUPS = window.TTCALC_CARRY_GROUPS;

  function carrySearch() {
    var fromHash = new URLSearchParams((location.hash || '').replace(/^#/, ''));
    var fromUrl = new URLSearchParams(location.search);
    var out = new URLSearchParams();
    CARRY_GROUPS.forEach(function (group) {
      var value = null;
      for (var i = 0; i < group.length; i++) {
        var el = document.getElementById(group[i]);
        if (el && el.value !== '') { value = el.value; break; }
        if (fromHash.get(group[i]) !== null) { value = fromHash.get(group[i]); break; }
        if (fromUrl.get(group[i]) !== null) { value = fromUrl.get(group[i]); break; }
      }
      if (value === null) return;
      group.forEach(function (name) { out.set(name, value); });
    });
    var qs = out.toString();
    return qs ? '#' + qs : '';
  }

  function syncNextstepLinks() {
    var nav = document.querySelector('.nextstep');
    if (!nav) return;
    var suffix = carrySearch();
    nav.querySelectorAll('a.nextstep-card[href]').forEach(function (a) {
      var raw = a.getAttribute('href') || '';
      var base = raw.split('#')[0].split('?')[0];
      if (base.indexOf('/tools/') !== 0) {
        a.setAttribute('href', base);
        return;
      }
      a.setAttribute('href', base + suffix);
    });
  }

  // Refresh on click so a link reflects the inputs as they are at that moment.
  document.addEventListener('click', function (event) {
    var link = event.target && event.target.closest
      ? event.target.closest('a.nextstep-card[href]') : null;
    if (link) syncNextstepLinks();
  }, true);

  function crossSource() {
    try {
      var params = new URLSearchParams(location.search);
      var source = (params.get('utm_source') || '').toLowerCase();
      var medium = (params.get('utm_medium') || '').toLowerCase();
      if (source === 'geoscore' && medium === 'site') return 'cross_site';
      if (source) return 'external';
      var ref = document.referrer;
      if (!ref) return 'direct';
      var host = new URL(ref).hostname.toLowerCase();
      if (/(^|\.)(google|bing|baidu|duckduckgo|yandex|ecosia|startpage|brave)\.[a-z.]+$/.test(host)) return 'search';
      return 'external';
    } catch (e) {
      return 'other';
    }
  }

  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[data-cross-site]');
    if (!link || typeof window.gtag !== 'function') return;
    window.gtag('event', 'cross_site_click', {
      target_site: link.getAttribute('data-cross-site'),
      source_type: crossSource()
    });
  });

  // Monetization, Chrome Extension funnel & sponsor inquiry click tracking
  document.addEventListener('click', function (event) {
    if (!event.target || !event.target.closest || !window.ttcalcTrackEvent) return;
    var extLink = event.target.closest('a[href^="/go/extension"], a[href^="/go/chrome"]');
    if (extLink) {
      var extHref = extLink.getAttribute('href') || '/go/extension';
      var placement = extLink.getAttribute('data-ext-placement');
      if (!placement) {
        if (extLink.closest('#ttcalcExtStrip')) placement = 'calculator_strip';
        else if (extLink.closest('.hero, .v5-hero')) placement = 'hero';
        else if (extLink.closest('.site-footer')) placement = 'footer';
        else placement = 'inline_content';
      }
      window.ttcalcTrackEvent('extension_cta_click', {
        target_route: extHref,
        placement: placement,
        lang: (document.documentElement.getAttribute('lang') || 'en').toLowerCase(),
        link_url: extLink.href,
        page_path: window.location.pathname,
        transport_type: 'beacon'
      });
      return;
    }
    var monLink = event.target.closest('a[href^="/go/"], a[rel~="sponsored"]');
    if (monLink && !monLink.hasAttribute('data-cross-site')) {
      var href = monLink.getAttribute('href') || '';
      window.ttcalcTrackEvent('monetization_outbound_click', {
        target_route: href,
        link_url: monLink.href,
        page_path: window.location.pathname,
        transport_type: 'beacon'
      });
    }
    var mailLink = event.target.closest('a[href^="mailto:"]');
    if (mailLink) {
      window.ttcalcTrackEvent('sponsor_inquiry_click', {
        page_path: window.location.pathname
      });
    }
  });

  window.ttcalcTrackEvent = function (name, params) {
    if (typeof window.gtag !== 'function') return;
    var payload = Object.assign({ source_type: crossSource() }, params || {});
    window.gtag('event', name, payload);
  };

  var calculatorTimers = {};
  window.ttcalcTrackCalculator = function (calculatorName) {
    if (!calculatorName) return;
    if (calculatorTimers[calculatorName]) clearTimeout(calculatorTimers[calculatorName]);
    calculatorTimers[calculatorName] = setTimeout(function () {
      window.ttcalcTrackEvent('calculator_computed', { calculator_name: calculatorName });
      delete calculatorTimers[calculatorName];
    }, 900);
  };

  // ---- Mobile sticky result summary ----
  // On phones the results panel sits about one viewport below the inputs,
  // so a seller editing a number cannot see the effect. While the real
  // panel is off-screen this bar mirrors its key totals at the bottom edge.
  // Desktop and embed mode never show it (CSS + guard below).
  function initStickyResult() {
    var panel = document.querySelector('.calc-results');
    if (!panel) return;
    var bar = document.createElement('div');
    bar.className = 'sticky-result';
    bar.setAttribute('aria-hidden', 'true');
    bar.setAttribute('role', 'button');
    bar.setAttribute('tabindex', '0');
    bar.title = T('hud.tapTip', 'Tap to jump to full breakdown');

    // Clicking anywhere on the bar smoothly scrolls to results
    bar.addEventListener('click', function () {
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    document.body.appendChild(bar);

    function pickRows() {
      // Prioritize primary seller metrics
      var preferred = ['#r_eff_profit', '#r_profit', '#r_take_home', '#r_roi_margin', '#r_margin', '#r_eff_rate', '#r_be_roas', '#r_corr_roas', '#r_diff', '#r_tts_fees', '#r_monthly_profit'];
      var picks = [];
      for (var p = 0; p < preferred.length; p++) {
        var el = panel.querySelector(preferred[p]);
        if (el) {
          var row = el.closest('.calc-result-row');
          if (row && row.offsetParent !== null && picks.indexOf(row) === -1) {
            picks.push(row);
            if (picks.length >= 3) break;
          }
        }
      }
      if (picks.length < 2) {
        var rows = panel.querySelectorAll('.calc-result-row');
        for (var i = rows.length - 1; i >= 0 && picks.length < 3; i--) {
          var r = rows[i];
          if (r.offsetParent === null) continue;
          if (picks.indexOf(r) === -1) picks.push(r);
        }
      }
      return picks;
    }

    function render() {
      var picks = pickRows();
      if (!picks.length) { bar.classList.remove('is-on'); return; }
      bar.textContent = '';

      var metricsWrap = document.createElement('div');
      metricsWrap.className = 'sr-metrics';

      for (var i = 0; i < picks.length; i++) {
        var item = document.createElement('span');
        item.className = 'sr-item';
        var k = document.createElement('span');
        k.className = 'sr-k';
        var l = picks[i].querySelector('.lbl') || picks[i].querySelector('span');
        var v = picks[i].querySelector('.val') || picks[i].querySelectorAll('span')[1];
        k.textContent = l ? l.textContent.trim().replace(/^[=−-]\s*/, '') : '';
        var vSpan = document.createElement('span');
        vSpan.className = 'sr-v';
        vSpan.textContent = v ? v.textContent.trim() : '';
        item.appendChild(k); item.appendChild(vSpan);
        metricsWrap.appendChild(item);
      }
      bar.appendChild(metricsWrap);

      var act = document.createElement('span');
      act.className = 'sr-action';
      act.innerHTML = '<span class="sr-act-txt">' + T('hud.details', 'Details') + '</span> <span class="sr-arrow">&uarr;</span>';
      bar.appendChild(act);
    }

    var tick = false;
    function update() {
      tick = false;
      var r = panel.getBoundingClientRect();
      var onScreen = r.bottom > 0 && r.top < (window.innerHeight || 800);
      var consent = document.querySelector('.consent-bar.is-open');
      bar.style.bottom = consent ? Math.round(consent.getBoundingClientRect().height) + 'px' : '';
      if (onScreen || document.documentElement.classList.contains('embed-mode')) {
        bar.classList.remove('is-on');
        return;
      }
      render();
      bar.classList.add('is-on');
    }
    function schedule() {
      if (!tick) { tick = true; requestAnimationFrame(update); }
    }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    if (window.MutationObserver) {
      new MutationObserver(schedule).observe(panel, { subtree: true, childList: true, characterData: true });
    }
    update();
  }

  // ---- Init on DOMContentLoaded ----
  
  // ---- Phase 2: PDF Report & Lead Modal Handlers ----
    // ---- Dynamic CSV Master Workbook Generator ----
  function generateMasterCsvContent() {
    var rows = [
      '# ==============================================================================',
      '# TTCalc.shop — TikTok Shop Free 10-SKU Starter & FBT Rate Card 2026',
      '# Official Rate Card: November 1, 2026 | 100% In-Browser Privacy Verified',
      '# ==============================================================================',
      '',
      '# --- TAB 1: OFFICIAL FBT WEIGHT TIERS & FULFILLMENT RATES (2026-11-01) ---',
      'Tier,Weight Range,Single Item Rate ($),2-Unit Order ($),3-Unit Order ($),4+ Unit Order ($)',
      'Tier 1,<=4 oz,4.28,2.52,1.91,1.56',
      'Tier 2,4-8 oz,4.52,2.91,2.36,1.93',
      'Tier 3,8-12 oz,4.70,3.05,2.61,2.23',
      'Tier 4,12-16 oz,5.10,3.16,2.78,2.36',
      'Tier 5,1-2 lb,5.71,3.92,3.14,2.60',
      'Tier 6,2-3 lb,6.27,4.30,3.25,2.76',
      'Tier 7,3-4 lb,6.92,4.70,3.55,3.12',
      'Tier 8,4-5 lb,7.66,5.09,4.54,4.54',
      'Tier 9,5-6 lb,8.58,6.19,5.46,5.46',
      'Tier 10,6-7 lb,8.88,6.50,6.14,6.08',
      'Tier 11,7-8 lb,9.22,6.90,6.76,6.70',
      'Tier 12,8-9 lb,9.42,7.00,6.77,6.59',
      'Tier 13,9-10 lb,9.63,7.46,7.30,7.30',
      'Tier 14,10-11 lb,10.64,8.30,8.10,8.10',
      'Tier 15,11-12 lb,10.75,9.20,9.00,9.00',
      'Tier 16,12-13 lb,10.98,10.04,10.04,10.04',
      'Tier 17,13-14 lb,11.44,10.42,10.42,10.42',
      'Tier 18,14-15 lb,11.85,10.80,10.80,10.80',
      'Tier 19,15-16 lb,12.67,12.67,12.67,12.67',
      'Tier 20,16-20 lb (Large),14.50,14.50,14.50,14.50',
      'Tier 21,20-30 lb (Large),18.50,18.50,18.50,18.50',
      'Tier 22,30-50 lb (Large),26.50,26.50,26.50,26.50',
      'Tier 23,50-70 lb (Large),34.50,34.50,34.50,34.50',
      'Tier 24,70-150 lb (Heavy/Bulky),55.00,55.00,55.00,55.00',
      '',
      '# --- TAB 2: MULTI-SKU PRODUCT SELECTION & PROFIT MARGIN WORKBENCH ---',
      'SKU,Product Name,Sale Price ($),COGS ($),Weight (oz),Creator Comm (%),Return Rate (%),Referral (6%),FBT Fee ($),Net Profit ($),Net Margin (%),Break-Even ROAS',
      'TTS-MIC-01,Wireless Lavalier Microphone,29.99,5.50,6,15%,10%,1.80,4.52,13.29,44.3%,2.26x',
      'TTS-LAMP-02,Sunset Projection Lamp,19.99,3.80,14,15%,8%,1.20,5.10,6.66,33.3%,3.00x',
      'TTS-GUASHA-03,Natural Jade Gua Sha Tool,14.99,1.80,4,20%,5%,0.90,4.28,4.92,32.8%,3.04x',
      'TTS-OIL-04,Rosemary Hair Growth Oil 2oz,18.50,2.50,5,20%,6%,1.11,4.52,6.54,35.3%,2.83x',
      'TTS-UTENSIL-05,Silicone Kitchen Utensils 12Pcs,34.99,8.20,32,10%,7%,2.10,5.71,15.12,43.2%,2.31x',
      'TTS-YOGA-06,Seamless High-Waist Leggings,24.99,4.80,9,15%,18%,1.50,4.70,9.63,38.5%,2.59x',
      'TTS-TUMBLER-07,Stainless Insulated Tumbler 40oz,27.99,6.90,22,10%,9%,1.68,5.71,10.50,37.5%,2.67x',
      'TTS-LED-08,RGB Smart LED Light Strip 32ft,16.99,3.20,11,15%,12%,1.02,4.70,5.22,30.7%,3.25x',
      'TTS-TEETH-09,Activated Coconut Charcoal Powder,15.99,1.90,4,20%,6%,0.96,4.28,5.54,34.7%,2.89x',
      'TTS-PET-10,Reusable Pet Hair Lint Roller,12.99,2.10,7,15%,8%,0.78,4.52,3.49,26.9%,3.72x'
    ];
    return rows.join('\r\n');
  }

  function downloadOfflineWorkbook() {
    var content = generateMasterCsvContent();
    var blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'TTCalc_Free_10SKU_Starter_2026.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    if (window.ttcalcTrackEvent) window.ttcalcTrackEvent('workbook_csv_downloaded');
  }

  function initPrintAndLeadModal() {
    // 1. PDF Report print trigger
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('#btnPrintReport');
      if (btn) {
        window.print();
        if (window.ttcalcTrackEvent) window.ttcalcTrackEvent('print_pdf_report');
      }
    });

    // 2. Google Sheets Lead Modal
    var modal = document.getElementById('sheetsLeadModal');
    if (!modal) return;

    var openBtns = document.querySelectorAll('#btnOpenSheetsModal');
    openBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        modal.style.display = 'flex';
        var emailInput = document.getElementById('leadEmail');
        var savedEmail = '';
        try { savedEmail = localStorage.getItem('ttcalc_lead_email') || ''; } catch (err) {}
        if (savedEmail && emailInput) emailInput.value = savedEmail;
        if (window.ttcalcTrackEvent) window.ttcalcTrackEvent('open_lead_modal');
      });
    });

    var closeBtn = document.getElementById('modalClose');
    var backdrop = document.getElementById('modalBackdrop');
    function closeModal() { modal.style.display = 'none'; }
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);

    var form = document.getElementById('leadSheetsForm');
    var successBox = document.getElementById('leadSuccessBox');
    var errorBox = document.getElementById('leadErrorBox');
    var submitBtn = document.getElementById('btnSubmitLead');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var emailInput = document.getElementById('leadEmail');
        var email = (emailInput && emailInput.value ? emailInput.value : '').trim();
        if (!email) return;

        if (errorBox) {
          errorBox.style.display = 'none';
          errorBox.textContent = '';
        }
        if (submitBtn) submitBtn.disabled = true;

        fetch('/api/lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email, tool: window.location.pathname })
        }).then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          try { localStorage.setItem('ttcalc_lead_email', email); } catch (err) {}
          form.style.display = 'none';
          if (successBox) successBox.style.display = 'block';
          if (window.ttcalcTrackEvent) {
            window.ttcalcTrackEvent('lead_generated', { tool: window.location.pathname });
          }
        }).catch(function () {
          if (submitBtn) submitBtn.disabled = false;
          if (errorBox) {
            errorBox.textContent = T('lead.modal.error', 'Submission failed. Please try again in a moment.');
            errorBox.style.display = 'block';
          }
        });
      });
    }

    // Direct workbook CSV download button
    document.addEventListener('click', function (e) {
      var dlBtn = e.target.closest('#btnDownloadMasterWorkbook');
      if (dlBtn) {
        e.preventDefault();
        downloadOfflineWorkbook();
      }
    });
  }

  // ---- Embed Mode Attribution & Setup ----
  function initEmbedMode() {
    if (!/[?&]embed=1/.test(window.location.search)) return;
    document.documentElement.classList.add('embed-mode');
    if (!document.querySelector('.embed-footer-badge')) {
      var badge = document.createElement('div');
      badge.className = 'embed-footer-badge';
      badge.innerHTML = '<a href="https://ttcalc.shop" target="_blank" rel="noopener"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px;margin-right:4px;"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>Powered by <strong>TTCalc.shop</strong> (Nov 2026 Rates)</a>';
      var calcWindow = document.querySelector('.calc-window') || document.querySelector('main') || document.body;
      calcWindow.appendChild(badge);
    }
  }

  // ---- Chrome Side Panel Extension Site-Wide Funnel ----
  function initChromeExtensionFunnel() {
    if (/[?&]embed=1/.test(window.location.search)) return;
    if (window.location.pathname.indexOf('/extension-welcome') === 0) return;

    function isZh() {
      var lang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
      if (lang.indexOf('zh') === 0) return true;
      try { return localStorage.getItem('ttcalc_lang') === 'zh'; } catch (e) { return false; }
    }

    // 1. Calculator page callout strip placed right AFTER .calc-window to guarantee 0.000 above-the-fold CLS
    var calcWin = document.querySelector('.calc-window');
    if (calcWin && !document.getElementById('ttcalcExtStrip')) {
      var strip = document.createElement('div');
      strip.id = 'ttcalcExtStrip';
      strip.style.cssText = 'background:var(--profit-tint, #CCFBF1);border:1px solid var(--profit-border, #99F6E4);border-radius:var(--r-panel, 8px);padding:10px 14px;margin:14px 0 18px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;';
      var copySpan = document.createElement('span');
      copySpan.style.cssText = 'font-size:0.85rem;color:var(--ink-display, #0D1117);';
      var ctaLink = document.createElement('a');
      ctaLink.href = '/go/extension';
      ctaLink.target = '_blank';
      ctaLink.rel = 'nofollow noopener';
      ctaLink.setAttribute('data-ext-placement', 'calculator_strip');
      ctaLink.style.cssText = 'font-size:0.82rem;font-weight:700;color:var(--profit, #0F766E);text-decoration:none;padding:4px 10px;background:var(--bg-panel, #FFFFFF);border-radius:var(--r-ctl, 4px);border:1px solid var(--profit-border, #99F6E4);white-space:nowrap;';

      var extIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px;margin-right:6px;color:var(--profit, #0F766E);"><path d="M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.61a2.404 2.404 0 0 1-1.705.707 2.402 2.402 0 0 1-1.704-.706l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.402 2.402 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.23 8.77c.24-.24.581-.353.917-.303.515.077.877.528 1.073 1.01a2.5 2.5 0 1 0 3.259-3.259c-.482-.196-.933-.558-1.01-1.073-.05-.336.062-.676.303-.917l1.525-1.525A2.402 2.402 0 0 1 12 1.998c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.968a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.967 1.02Z"/></svg>';
      function syncStripText() {
        if (isZh()) {
          copySpan.innerHTML = extIcon + '<strong>逛选品页或后台时不想切标签页？</strong>安装免费 TTCalc Chrome 侧边栏插件（美/英区 2026 费率，0 网页权限）。';
          ctaLink.textContent = '添加至 Chrome →';
        } else {
          copySpan.innerHTML = extIcon + '<strong>Sourcing across tabs?</strong> Pin our free Chrome Side Panel extension to calculate US &amp; UK margins alongside any page.';
          ctaLink.textContent = 'Add to Chrome — Free →';
        }
      }
      syncStripText();
      strip.appendChild(copySpan);
      strip.appendChild(ctaLink);
      calcWin.parentNode.insertBefore(strip, calcWin.nextSibling);
      document.addEventListener('ttcalc:langchange', syncStripText);
    }

    // 2. Footer Tools list entry
    var footerToolsList = document.querySelector('.site-footer .footer-col ul');
    if (footerToolsList && !footerToolsList.querySelector('a[href="/go/extension"]')) {
      var li = document.createElement('li');
      var fa = document.createElement('a');
      fa.href = '/go/extension';
      fa.target = '_blank';
      fa.rel = 'nofollow noopener';
      fa.setAttribute('data-ext-placement', 'footer');
      function syncFooterLink() {
        fa.textContent = isZh() ? 'Chrome 侧边栏插件 →' : 'Chrome Side Panel Extension →';
      }
      syncFooterLink();
      li.appendChild(fa);
      footerToolsList.appendChild(li);
      document.addEventListener('ttcalc:langchange', syncFooterLink);
    }
  }

  function init() {
    if (!document.querySelector('.scroll-progress') && document.body) {
      var sp = document.createElement('div');
      sp.className = 'scroll-progress';
      sp.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(sp, document.body.firstChild);
    }
    initCountUp();
    initScrollReveal();
    initFaqAccordion();
    initSlidingIndicators();
    initSaleGuard();
    initStickyResult();
    initPrintAndLeadModal();
    initEmbedMode();
    initChromeExtensionFunnel();
    // Next frame: workspace.js loads after ux.js and fills inputs from the
    // URL, so reading values synchronously here would capture the defaults.
    requestAnimationFrame(syncNextstepLinks);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
