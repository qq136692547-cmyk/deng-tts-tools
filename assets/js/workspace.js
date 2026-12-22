// ttcalc workspace: auto-save inputs, pinned product cards, shareable links
(function () {
  'use strict';
  var KEY = 'ttcalc.workspace.v1';
  var PAGE = location.pathname.replace(/^\/+|\/+$/g, '');
  var getEl = function (s) { return document.getElementById(s); };

  // Panel copy built in JS goes through the shared dictionary when it is
  // available (i18n.js loads before this file).
  function T(key, fallback) { return window.ttcalcT ? window.ttcalcT(key, fallback) : fallback; }

  function fieldEls() {
    var out = [];
    var section = document.querySelector('.calc-inputs');
    if (!section) return out;
    section.querySelectorAll('input, select').forEach(function (el) {
      if (el.type === 'button' || el.type === 'submit' || el.type === 'hidden' || !el.id) return;
      out.push(el);
    });
    return out;
  }

  function collectState() {
    var s = {};
    fieldEls().forEach(function (el) {
      if (el.type === 'checkbox' || el.type === 'radio') s[el.id] = el.checked ? '1' : '0';
      else s[el.id] = el.value;
    });
    return s;
  }

  function applyState(s, dispatch) {
    // A product saved on another tool page uses that page's field names, so
    // expand each synonym group before filling inputs. Groups live in ux.js.
    var merged = {};
    Object.keys(s || {}).forEach(function (k) { merged[k] = s[k]; });
    if (window.ttcalcNormalizeLandedCostState) window.ttcalcNormalizeLandedCostState(merged);
    var groups = window.TTCALC_CARRY_GROUPS || [];
    groups.forEach(function (group) {
      for (var i = 0; i < group.length; i++) {
        if (merged[group[i]] === undefined) continue;
        for (var j = 0; j < group.length; j++) {
          if (merged[group[j]] === undefined) merged[group[j]] = merged[group[i]];
        }
        break;
      }
    });
    fieldEls().forEach(function (el) {
      if (merged[el.id] === undefined) return;
      var v = merged[el.id];
      if (el.type === 'checkbox' || el.type === 'radio') {
        var want = (v === true || v === 'true' || v === '1');
        if (el.checked !== want) {
          el.checked = want;
          if (dispatch) {
            el.dispatchEvent(new Event('change', { bubbles: true }));
            el.dispatchEvent(new Event('input', { bubbles: true }));
          }
        }
      } else if (el.value !== String(v)) {
        el.value = String(v);
        if (dispatch) {
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
    });
  }

  function loadStore() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY));
      if (v && typeof v === 'object') return v;
    } catch (e) {}
    return { products: [] };
  }

  function saveStore(store) {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {}
  }

  function optText(id, val) {
    var sel = getEl(id);
    if (!sel || !val) return null;
    var o = sel.querySelector('option[value="' + val + '"]');
    return o ? o.textContent.trim() : null;
  }

  function defaultName(s) {
    var parts = [];
    var price = s.salePrice || s.sale;
    if (price) parts.push('$' + price);
    var tier = optText('fbtTier', s.fbtTier);
    if (tier) parts.push(tier);
    var units = optText('fbtUnits', s.fbtUnits);
    if (units && units.indexOf('1 unit') !== 0) parts.push(units);
    var cat = optText('category', s.category);
    if (cat && cat.indexOf('%') >= 0) parts.push(cat);
    if (!parts.length) parts.push(T('ws.savedCalc', 'Saved calculation'));
    return parts.join(' \u00b7 ');
  }

  function products() {
    var store = loadStore();
    if (!Array.isArray(store.products)) store.products = [];
    return store;
  }

  // Saved products are global: one product is visible on every tool page.
  // Older records predate productId, so fall back to id.
  function productId(p) { return p.productId || p.id; }

  function fromLabel(page) {
    var seg = String(page || '').split('/').pop().replace(/^tiktok-/, '');
    if (!seg) return '';
    return seg.replace(/[-_]/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  function render() {
    var list = getEl('wsList');
    if (!list) return;
    var store = products();
    var mine = store.products.slice();
    if (!mine.length) {
      list.innerHTML = '<span class="ws-empty">'
        + T('ws.empty', 'Save current inputs to pin a product. Your inputs also auto-save on this device.') + '</span>';
      return;
    }
    list.innerHTML = '';
    mine.forEach(function (p) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ws-card';
      btn.setAttribute('data-id', productId(p));
      var from = p.page && p.page !== PAGE ? fromLabel(p.page) : '';
      btn.title = from
        ? T('ws.fromPrefix', 'From ') + from
          + T('ws.onlyMatching', ' \u00b7 only matching fields load here')
        : T('ws.loadProduct', 'Load this product');
      var name = document.createElement('span');
      name.className = 'ws-name';
      name.textContent = p.name || defaultName(p.state);
      var del = document.createElement('span');
      del.className = 'ws-del';
      del.setAttribute('data-del', p.id);
      del.setAttribute('role', 'button');
      del.setAttribute('aria-label', 'Delete product');
      del.textContent = '\u00d7';
      btn.appendChild(name);
      btn.appendChild(del);
      list.appendChild(btn);
    });
  }

  function flash(btn, label) {
    if (!btn) return;
    var orig = btn.textContent;
    btn.textContent = label;
    btn.classList.add('copied');
    setTimeout(function () { btn.textContent = orig; btn.classList.remove('copied'); }, 1800);
  }

  function saveCurrent() {
    var nameInput = getEl('wsName');
    var name = nameInput ? nameInput.value.trim() : '';
    var state = collectState();
    var store = products();
    var idx = -1;
    for (var i = 0; i < store.products.length; i++) {
      if (JSON.stringify(store.products[i].state) === JSON.stringify(state)) { idx = i; break; }
    }
    if (idx >= 0) {
      store.products[idx].savedAt = Date.now();
      if (name) store.products[idx].name = name;
    } else {
      var pid = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      store.products.unshift({
        id: pid,
        productId: pid,
        page: PAGE,
        name: name || defaultName(state),
        state: state,
        savedAt: Date.now()
      });
    }
    store.last = store.last || {};
    store.last[PAGE] = state;
    saveStore(store);
    render();

    if (window.ttcalcTrackEvent) window.ttcalcTrackEvent('save_product');
    flash(getEl('wsSave'), T('ws.saved', 'Saved'));
  }

  function loadProduct(id) {
    var store = products();
    var p = null;
    store.products.forEach(function (x) { if (productId(x) === id) p = x; });
    if (!p) return;
    applyState(p.state, true);
    var nameInput = getEl('wsName');
    if (nameInput) nameInput.value = p.name || '';
  }

  function removeProduct(id) {
    var store = products();
    var next = [];
    store.products.forEach(function (x) { if (productId(x) !== id) next.push(x); });
    store.products = next;
    saveStore(store);
    render();
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  function copyLink(btn) {
    var p = new URLSearchParams();
    fieldEls().forEach(function (el) {
      if (el.type === 'checkbox' || el.type === 'radio') p.set(el.id, el.checked ? '1' : '0');
      else p.set(el.id, el.value);
    });
    var langQ = '';
    try {
      if (new URLSearchParams(location.search).get('lang') === 'zh') langQ = '?lang=zh';
    } catch (e) {}
    var url = location.origin + location.pathname + langQ + '#' + p.toString();
    var done = function () { flash(btn, T('ui.copied', 'Copied')); if (window.ttcalcTrackEvent) window.ttcalcTrackEvent('copy_share_link'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(function () { fallbackCopy(url); done(); });
    } else {
      fallbackCopy(url);
      done();
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var inputsArea = document.querySelector('.calc-inputs');
    if (!inputsArea) return; // not a tool page

    var knownKeys = new Set();
    fieldEls().forEach(function (el) { knownKeys.add(el.id); });
    (window.TTCALC_CARRY_GROUPS || []).forEach(function (group) {
      group.forEach(function (k) { knownKeys.add(k); });
    });

    function readUrlParams() {
      var hashParams = new URLSearchParams((location.hash || '').replace(/^#/, ''));
      var searchParams = new URLSearchParams(location.search);
      var paramState = {};
      var hasCalcParams = false;
      var hadLegacyQueryCalc = false;
      var fromVal = hashParams.get('from') || searchParams.get('from') || '';

      searchParams.forEach(function (val, key) {
        if (knownKeys.has(key)) {
          paramState[key] = val;
          hasCalcParams = true;
          hadLegacyQueryCalc = true;
        } else if (key === 'from' && val === 'landed_cost') {
          hadLegacyQueryCalc = true;
        }
      });

      hashParams.forEach(function (val, key) {
        if (knownKeys.has(key)) {
          paramState[key] = val;
          hasCalcParams = true;
        }
      });

      return {
        paramState: paramState,
        hasCalcParams: hasCalcParams,
        hadLegacyQueryCalc: hadLegacyQueryCalc,
        fromVal: fromVal
      };
    }

    var parsed = readUrlParams();

    if (parsed.hadLegacyQueryCalc && window.history && window.history.replaceState) {
      try {
        var cleanSearch = new URLSearchParams(location.search);
        var cleanHash = new URLSearchParams((location.hash || '').replace(/^#/, ''));
        Object.keys(parsed.paramState).forEach(function (k) {
          if (!cleanHash.has(k)) cleanHash.set(k, parsed.paramState[k]);
        });
        if (parsed.fromVal && !cleanHash.has('from')) cleanHash.set('from', parsed.fromVal);
        knownKeys.forEach(function (k) { cleanSearch.delete(k); });
        if (cleanSearch.get('from') === 'landed_cost') cleanSearch.delete('from');
        var nextQs = cleanSearch.toString();
        var nextHash = cleanHash.toString();
        var cleanUrl = location.pathname + (nextQs ? '?' + nextQs : '') + (nextHash ? '#' + nextHash : '');
        window.history.replaceState(null, '', cleanUrl);
      } catch (e) {}
    }

    var notice = getEl('cogsImportNotice');
    if (notice) notice.style.display = (parsed.fromVal === 'landed_cost') ? 'block' : 'none';

    var hasCalcParams = parsed.hasCalcParams;
    if (hasCalcParams) {
      applyState(parsed.paramState, true);
    } else {
      var store = products();
      var last = store.last && store.last[PAGE];
      if (last) applyState(last, true);
    }

    window.addEventListener('hashchange', function () {
      var nextParsed = readUrlParams();
      if (nextParsed.hasCalcParams) {
        hasCalcParams = true;
        applyState(nextParsed.paramState, true);
      }
      var noticeEl = getEl('cogsImportNotice');
      if (noticeEl) noticeEl.style.display = (nextParsed.fromVal === 'landed_cost') ? 'block' : 'none';
    });

    var hasWsList = !!getEl('wsList');
    if (hasWsList) {
      render();
      var saveBtn = getEl('wsSave');
      if (saveBtn) saveBtn.addEventListener('click', saveCurrent);
      var linkBtn = getEl('wsLink');
      if (linkBtn) linkBtn.addEventListener('click', function () { copyLink(linkBtn); });

      document.addEventListener('click', function (e) {
        var target = e.target;
        var del = target.closest ? target.closest('[data-del]') : null;
        if (del) {
          e.stopPropagation();
          e.preventDefault();
          removeProduct(del.getAttribute('data-del'));
          return;
        }
        var card = target.closest ? target.closest('.ws-card') : null;
        if (card) loadProduct(card.getAttribute('data-id'));
      });
    }

    window.addEventListener('pagehide', function () {
      if (!hasCalcParams) {
        var st2 = products();
        st2.last = st2.last || {};
        st2.last[PAGE] = collectState();
        saveStore(st2);
      }
    });

    if (!hasCalcParams) {
      var timer = null;
      var scheduleAutoSave = function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          var st = products();
          st.last = st.last || {};
          st.last[PAGE] = collectState();
          saveStore(st);
        }, 400);
      };
      inputsArea.addEventListener('input', scheduleAutoSave);
      inputsArea.addEventListener('change', scheduleAutoSave);
    }
  });
  // i18n sets the language after this script runs, so refresh the list it
  // builds or the pinned-product copy keeps the old language.
  document.addEventListener('ttcalc:langchange', render);
})();
