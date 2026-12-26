// landed-cost.js - TikTok Shop landed cost calculator
// Incorporates US CBP Formal Entry fees: MPF (19 CFR 24.23) + HMF (19 CFR 24.24)
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }
  function T(key, fallback) { return window.ttcalcT ? window.ttcalcT(key, fallback) : fallback; }
  function num(id) {
    var v = parseFloat($(id) && $(id).value);
    return isNaN(v) || v < 0 ? 0 : v;
  }
  function money(v) {
    if (!isFinite(v) || Math.abs(v) < 0.005) return '$0.00';
    return (v < 0 ? '-$' : '$') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function pct(v) {
    return (Math.round(v * 10) / 10).toLocaleString('en-US') + '%';
  }

  var catPresets = {
    elec: { mfn: 0, s301: 25 },
    beauty: { mfn: 3.5, s301: 25 },
    home: { mfn: 5.0, s301: 25 },
    apparel: { mfn: 14.0, s301: 25 },
    shoes: { mfn: 20.0, s301: 25 },
    bags: { mfn: 17.5, s301: 25 },
    toys: { mfn: 0, s301: 25 }
  };

  // FY 2027 MPF limits effective 2026-10-01 (91 FR 48398).
  // HMF applies only when the user confirms qualifying vessel/port use.
  function calcImportFees(goods) {
    var autoEl = $('autoCbpFees');
    var auto = !!(autoEl && autoEl.checked);
    var ocean = $('applyHmf');
    if (ocean) {
      ocean.disabled = !auto;
      if (!auto) ocean.checked = false;
      if (ocean.parentElement) {
        ocean.parentElement.style.opacity = auto ? '' : '0.55';
        ocean.parentElement.style.cursor = auto ? 'pointer' : 'not-allowed';
      }
    }
    var mpf = auto && goods > 0 ? Math.min(Math.max(goods * 0.003464, 34.58), 670.86) : 0;
    var hmf = auto && ocean && ocean.checked ? goods * 0.00125 : 0;
    var broker = num('brokerFee');
    var other = num('otherFees');
    // Round each modeled line item to cents before adding it to the total.
    mpf = Math.round(mpf * 100) / 100;
    hmf = Math.round(hmf * 100) / 100;
    return { mpf: mpf, hmf: hmf, broker: broker, other: other, total: mpf + hmf + broker + other };
  }

  // Older workspace states/links stored a generated fee total in otherFees.
  // Do not restore that subtotal as a manual fee on top of the new estimate.
  window.ttcalcNormalizeLandedCostState = function (state) {
    if (state.applyHmf !== undefined || state.brokerFee !== undefined || state.autoCbpFees === undefined || state.otherFees === undefined) return;
    var auto = state.autoCbpFees;
    if (auto === true || auto === 'true' || auto === '1') state.otherFees = '0';
    state.autoCbpFees = '0';
    state.applyHmf = '0';
    state.brokerFee = '0';
  };

  function compute() {
    var goods = num('goods');
    var units = Math.max(1, Math.round(num('units')) || 1);
    var freight = num('freight');
    var insurance = num('insurance');
    var fees = calcImportFees(goods);
    var hint = $('cbpFeesHint');
    if (hint) {
      hint.textContent = T('lnd.cbp.hint', 'MPF {0} + HMF {1} + broker {2} + other {3} = {4}')
        .replace('{0}', money(fees.mpf))
        .replace('{1}', money(fees.hmf))
        .replace('{2}', money(fees.broker))
        .replace('{3}', money(fees.other))
        .replace('{4}', money(fees.total));
    }
    var other = fees.total;
    var ratePct = num('mfn') + num('s301') + num('s232');
    var duty = goods * ratePct / 100;
    var total = goods + freight + insurance + duty + other;
    var unitLanded = total / units;

    $('r_base').textContent = money(goods);
    $('r_rate').textContent = pct(ratePct);
    $('r_duty').textContent = '-' + money(duty);
    $('r_ship').textContent = '-' + money(freight + insurance);
    $('r_other').textContent = '-' + money(other);
    $('r_total').textContent = money(total);
    $('r_unit').textContent = money(unitLanded);
    $('r_dutyunit').textContent = money(duty / units);

    var transferBtn = $('btnTransferProfit');
    if (transferBtn) {
      transferBtn.innerHTML = '<span>' + T('lnd.transfer.btnFmt', 'Transfer {0} Landed Cost to Profit Calculator').replace('{0}', money(unitLanded)) + ' &rarr;</span>';
    }

    if (window.ttcalcTrackCalculator) window.ttcalcTrackCalculator('landed_cost');
  }

  // Origin switch: Section 301 is a China-only trade action
  function wireOrigin() {
    var origin = $('origin'), s301 = $('s301');
    if (!origin || !s301) return;
    origin.addEventListener('change', function () {
      if (origin.value === 'cn') {
        if (s301.value === '0' || s301.value === '') s301.value = '25';
      } else {
        s301.value = '0';
      }
      compute();
    });
  }

  // Category presets helper
  function wirePresets() {
    var presetSel = $('catPreset');
    var origin = $('origin');
    var mfn = $('mfn');
    var s301 = $('s301');
    if (!presetSel) return;
    function applyPreset() {
      var val = presetSel.value;
      if (catPresets[val]) {
        var p = catPresets[val];
        if (mfn) mfn.value = p.mfn;
        if (s301) {
          if (origin && origin.value !== 'cn') {
            s301.value = 0;
          } else {
            s301.value = p.s301;
          }
        }
        compute();
      }
    }
    presetSel.addEventListener('change', applyPreset);
    presetSel.addEventListener('input', applyPreset);
  }

  // 1-Click transfer to Profit Calculator
  function wireTransfer() {
    var btn = $('btnTransferProfit');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var goods = num('goods');
      var units = Math.max(1, Math.round(num('units')) || 1);
      var freight = num('freight');
      var insurance = num('insurance');
      var other = calcImportFees(goods).total;
      var ratePct = num('mfn') + num('s301') + num('s232');
      var duty = goods * ratePct / 100;
      var total = goods + freight + insurance + duty + other;
      var unitLanded = (total / units).toFixed(2);
      var qs = new URLSearchParams();
      try {
        var cur = new URLSearchParams(window.location.search);
        if (cur.get('embed') === '1') qs.set('embed', '1');
        if (cur.get('lang') === 'zh' || document.documentElement.lang === 'zh') qs.set('lang', 'zh');
      } catch (e) {}
      var qStr = qs.toString();
      window.location.href = '/tools/tiktok-profit-calculator/' + (qStr ? '?' + qStr : '') + '#cogs=' + encodeURIComponent(unitLanded) + '&from=landed_cost';
    });
  }

  function init() {
    ['goods', 'units', 'freight', 'insurance', 'mfn', 's301', 's232', 'brokerFee', 'otherFees']
      .forEach(function (id) {
        var el = $(id);
        if (el) el.addEventListener('input', compute);
      });
    ['autoCbpFees', 'applyHmf'].forEach(function (id) {
      var el = $(id);
      if (el) el.addEventListener('change', compute);
    });

    wireOrigin();
    wirePresets();
    wireTransfer();
    compute();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  document.addEventListener('ttcalc:langchange', compute);
})();
