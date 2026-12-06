(function () {
  'use strict';
  var R = window.TTCALC_RATES;
  var get = function (s) { return document.getElementById(s); };
  function num(s) { var v = parseFloat(s); return isNaN(v) || v < 0 ? 0 : v; }
  // JS-built strings go through the shared dictionary when it is available.
  function T(key, fallback) { return window.ttcalcT ? window.ttcalcT(key, fallback) : fallback; }
  function fmt(n) {
    if (!isFinite(n) || Math.abs(n) < 0.005) return '$0.00';
    var sign = n < 0 ? '-' : '';
    var s = Math.abs(n).toFixed(2);
    return sign + '$' + s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  // Single-line summary is the only live region; announcing the whole result
  // block made screen readers repeat every row on each keystroke.
  var announceTimer;
  function announce(text) {
    clearTimeout(announceTimer);
    announceTimer = setTimeout(function () {
      var el = get('calcSummary');
      if (el) el.textContent = text;
    }, 200);
  }

    function renderStressTable(sale, revenue, cogs, referralRate, fbt, txn, returnHandlingFee, samplePerUnit, curCreator, curReturn) {
    var tbody = get('stressTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    var commTiers = [0.05, 0.10, 0.15, 0.20, 0.25, 0.30];
    var retTiers  = [0.05, 0.10, 0.15, 0.20, 0.25, 0.30];

    for (var r = 0; r < retTiers.length; r++) {
      var ret = retTiers[r];
      var tr = document.createElement('tr');
      
      var thRow = document.createElement('td');
      thRow.className = 'row-header';
      thRow.textContent = T('roas.js.retRow', '{0}% Ret').replace('{0}', Math.round(ret * 100));
      tr.appendChild(thRow);

      for (var c = 0; c < commTiers.length; c++) {
        var comm = commTiers[c];
        var cellCreator = sale * comm;
        var cellPlatFees = (revenue * (referralRate / 100)) + fbt + txn + cellCreator;
        var cellRetImpact = cogs * ret + Math.min((revenue * (referralRate / 100)) * R.refundAdminRate, R.refundAdminCap) * ret + returnHandlingFee * ret;
        var cellPreAdProfit = revenue - cellPlatFees - cogs - cellRetImpact - samplePerUnit;
        var cellBeRoas = cellPreAdProfit > 0 ? (revenue / cellPreAdProfit) : 0;

        var td = document.createElement('td');
        var isCurrent = (Math.abs(curReturn - ret) < 0.025) && (Math.abs(curCreator - comm) < 0.025);
        if (isCurrent) td.classList.add('cell-active');

        if (cellPreAdProfit <= 0) {
          td.className = (td.className + ' cell-blowout').trim();
          td.textContent = T('roas.js.loss', 'Loss');
          td.title = T('roas.js.tipLoss', 'Pre-ad margin is negative (-${0}/unit). No ROAS can break even.').replace('{0}', Math.abs(cellPreAdProfit).toFixed(2));
        } else if (cellBeRoas > 6.0) {
          td.className = (td.className + ' cell-unviable').trim();
          td.textContent = cellBeRoas.toFixed(2) + 'x';
          td.title = T('roas.js.tipHigh', 'High ad risk: Break-even ROAS {0}x').replace('{0}', cellBeRoas.toFixed(2));
        } else if (cellBeRoas > 3.5) {
          td.className = (td.className + ' cell-danger').trim();
          td.textContent = cellBeRoas.toFixed(2) + 'x';
          td.title = T('roas.js.tipFragile', 'Fragile margin: Break-even ROAS {0}x').replace('{0}', cellBeRoas.toFixed(2));
        } else if (cellBeRoas > 2.2) {
          td.className = (td.className + ' cell-warn').trim();
          td.textContent = cellBeRoas.toFixed(2) + 'x';
          td.title = T('roas.js.tipManage', 'Manageable: Break-even ROAS {0}x').replace('{0}', cellBeRoas.toFixed(2));
        } else {
          td.className = (td.className + ' cell-safe').trim();
          td.textContent = cellBeRoas.toFixed(2) + 'x';
          td.title = T('roas.js.tipSafe', 'Healthy & scalable: Break-even ROAS {0}x').replace('{0}', cellBeRoas.toFixed(2));
        }
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
  }

function calc() {
    var sale = num(get('sale').value);
    var cogs = num(get('cogs').value);
    var returnRate = Math.min(100, num(get('returnRate').value)) / 100;
    var returnHandlingFee = num(get('returnHandlingFee').value);
    var catSel = get('category');
    var referralRate = catSel ? parseFloat(catSel.value) : R.defaultReferralRate;
    var creatorPct = Math.min(80, num(get('creator').value)) / 100;
    var roas = num(get('roas').value);
    var monthlyUnits = num(get('monthlyUnits').value);
    var shipCharged = num(get('shipCharged').value);   // shipping the buyer pays us

    if (isNaN(sale) || sale <= 0) {
      // Do not fall through to the maths on a missing price -- clear stale figures cleanly.
      ['r_ship_charged','r_platform_fees','r_return_impact','r_sample_cost','r_pre_ad_profit','r_be_roas','r_ad_cost','r_corrected_roas','r_net_profit','r_monthly_ad','r_monthly_profit'].forEach(function (id) {
        var el = get(id);
        if (el) el.textContent = '\u2014';
      });
      var sc0 = get('row_ship_charged');
      if (sc0 && sc0.style) sc0.style.display = 'none';
      var rs0 = get('row_sample_cost');
      if (rs0 && rs0.style) rs0.style.display = 'none';
      var tb0 = get('stressTableBody');
      if (tb0) tb0.innerHTML = '';
      var st0 = get('r_status');
      if (st0) {
        st0.textContent = T('calc.roas.status.noPrice', 'Enter a sale price to calculate.');
        st0.classList.remove('good', 'bad');
      }
      announce(T('calc.roas.status.noPrice', 'Enter a sale price to calculate.'));
      return;
    }

    // What the buyer pays us. TikTok charges the referral fee on this (its commission policy note:
    // "buyer payment includes shipping paid by the buyer"), and it is the same figure the Ads
    // Manager reports as gross revenue - "the buyer's final price, including any shipping, minus
    // sales tax". Tax is excluded and we have no tax input, so this is the base. See /rate-updates/.
    var revenue = sale + shipCharged;

    // 2026 TikTok Shop US fees (Seller Center, Aug 2026)
    var referral = revenue * (referralRate / 100); // varies by category (default 6%, Jewelry/Pre-Owned 5%)
    var fbt      = window.FBT_TIERS ? window.FBT_TIERS[+get('fbtTier').value || 0].rates[+get('fbtUnits').value || 0] : 0; // FBT per unit (Seller Center rate card, Jul 13 2026)
    var txn      = R.transactionFee;             // flat transaction fee per order (rates.js)
    var creator  = sale * creatorPct;  // base = item price, NOT the buyer total (see tiktok-fee-calculator.js)
    var platformFees = referral + fbt + txn + creator;

    // Return impact: inventory loss on returned units is charged against COGS
    // (not the sale price) + 20% of referral fee (capped $5) + FBT return handling.
    // This page has no resale-rate input, so it treats returned units as fully
    // unsellable - the conservative end, and identical to the Profit Calculator
    // when its resale rate is 0%. We now share their cost-of-goods definition
    // instead of writing off the full sale price. See /rate-updates/ (2026-09-29).
    var returnImpact = cogs * returnRate + Math.min(referral * R.refundAdminRate, R.refundAdminCap) * returnRate + returnHandlingFee * returnRate;
    var sampleUnits = get('sampleUnits') ? num(get('sampleUnits').value) : 0;
    var sampleShip = get('sampleShip') ? num(get('sampleShip').value) : 0;
    var sampleShipField = get('sampleShipField');
    if (sampleShipField) sampleShipField.style.display = sampleUnits > 0 ? '' : 'none';

    var sampleTotalCost = sampleUnits * (cogs + sampleShip);
    var samplePerUnit = (monthlyUnits > 0 && sampleUnits > 0) ? (sampleTotalCost / monthlyUnits) : 0;

    var rowSample = get('row_sample_cost');
    if (rowSample) {
      if (sampleUnits > 0) {
        rowSample.style.display = '';
        var rSampleVal = get('r_sample_cost');
        if (rSampleVal) rSampleVal.textContent = '-' + fmt(samplePerUnit);
      } else {
        rowSample.style.display = 'none';
      }
    }


    var preAdProfit = revenue - platformFees - cogs - returnImpact - samplePerUnit;
    var preAdMargin = revenue > 0 ? (preAdProfit / revenue) * 100 : 0;
    // Break-even ROAS and the ad cost it is derived from must use the same revenue figure the
    // platform reports ROAS on (buyer total, shipping included) - otherwise the two sides of
    // netProfit = preAdProfit - adCost would be built on different revenue definitions.
    var beRoas = preAdProfit > 0 ? revenue / preAdProfit : 0;
    var adCost = roas > 0 ? revenue / roas : 0;

    // Corrected ROAS: revenue after returns divided by ad spend
    var correctedRevenue = Math.max(0, revenue * (1 - returnRate));
    var correctedRoas = adCost > 0 ? correctedRevenue / adCost : 0;
    var netProfit = preAdProfit - adCost;
    var netMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;
    // Monthly projection uses the rounded per-unit figures shown above
    var adCostR = Math.round(adCost * 100) / 100;
    var netProfitR = Math.round(netProfit * 100) / 100;
    var monthlyAd = adCostR * monthlyUnits;
    var monthlyProfit = netProfitR * monthlyUnits;

    get('r_platform_fees').textContent = '-' + fmt(platformFees);
    // Buyer-paid shipping is only shown once there is some - same pattern as the fee calculator's
    // hidden transaction-fee and return rows, so the default result stack is unchanged.
    var scRow = get('row_ship_charged');
    if (shipCharged > 0) {
      get('r_ship_charged').textContent = fmt(shipCharged);
      if (scRow && scRow.style) scRow.style.display = '';
    } else if (scRow && scRow.style) {
      scRow.style.display = 'none';
    }
    get('r_return_impact').textContent = '-' + fmt(returnImpact);
    get('r_pre_ad_profit').textContent = fmt(preAdProfit) + ' (' + preAdMargin.toFixed(1) + '%)';
    get('r_be_roas').textContent = beRoas > 0 ? beRoas.toFixed(2) + 'x' : '—';
    get('r_ad_cost').textContent = '-' + fmt(adCost);
    get('r_corrected_roas').textContent = correctedRoas > 0 ? correctedRoas.toFixed(2) + 'x' : '—';
    get('r_net_profit').textContent = fmt(netProfit) + ' (' + netMargin.toFixed(1) + '%)';
    get('r_monthly_ad').textContent = '-' + fmt(monthlyAd);
    get('r_monthly_profit').textContent = fmt(monthlyProfit);

    var st = get('r_status');
    var status = '';
    if (roas <= 0) { status = T('calc.roas.status.enter', 'Enter a reported ROAS'); st.classList.remove('good', 'bad'); }
    else if (beRoas <= 0) { status = T('calc.roas.status.notProfitable', 'Not profitable before ads'); st.classList.remove('good'); st.classList.add('bad'); }
    else if (roas > beRoas) { status = T('calc.roas.status.above', 'Above break-even'); st.classList.remove('bad'); st.classList.add('good'); }
    else if (roas < beRoas) { status = T('calc.roas.status.below', 'Below break-even'); st.classList.remove('good'); st.classList.add('bad'); }
    else { status = T('calc.roas.status.at', 'At break-even'); st.classList.remove('good', 'bad'); }
    st.textContent = status;

        // SaaS Break-even math update
    var beEl = get('beMathText');
    if (beEl) {
      if (netProfit > 0) {
        var fmOrders = Math.ceil(44.10 / netProfit);
        var kaloOrders = Math.ceil(59.90 / netProfit);
        beEl.innerHTML = T('calc.js.beRoasPositive', 'At <strong>{0}/unit</strong> corrected net profit, FastMoss ad tracking ($44.10/mo with code) pays for itself in <strong>{1} orders/month</strong> (Kalodata: <strong>{2} orders</strong>).')
          .replace('{0}', fmt(netProfit))
          .replace('{1}', fmOrders)
          .replace('{2}', kaloOrders);
      } else {
        beEl.innerHTML = T('calc.js.beNegative', 'Warning: Net profit is currently negative. Track winning creative hooks on FastMoss before scaling GMV Max ad budget.');
      }
    }

        renderStressTable(sale, revenue, cogs, referralRate, fbt, txn, returnHandlingFee, samplePerUnit, creatorPct, returnRate);

    announce(T('calc.roas.announce', 'Net profit {0} ({1}%), {2}.')
      .replace('{0}', fmt(netProfit)).replace('{1}', netMargin.toFixed(1)).replace('{2}', status));
  }

  document.addEventListener('DOMContentLoaded', function () {
    ['sale','cogs','sampleUnits','sampleShip','category','fbtTier','fbtUnits','returnRate','returnHandlingFee','creator','roas','monthlyUnits','shipCharged'].forEach(function (id) {
      var el = get(id); if (el) el.addEventListener('input', function () {
        calc();
        if (window.ttcalcTrackCalculator) window.ttcalcTrackCalculator('tiktok-roas');
      });
    });
    calc();
  });
  // See tiktok-fee-calculator.js: the first pass runs before the language is set.
  document.addEventListener('ttcalc:langchange', calc);
})();
