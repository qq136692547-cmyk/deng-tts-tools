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

  
  // BFCM Promotion Discount Simulator State
  var bfcmDiscountPct = 10;
  var hasRendered = false;
  var prevVals = { effProfit: null, simSaved: null, bfcmPrice: null, bfcmProfit: null, bfcmSurge: null };

  function rollIfChanged(el, key, newVal) {
    if (hasRendered && prevVals[key] !== null && isFinite(newVal) && Math.abs(newVal - prevVals[key]) > 0.004 && window.ttcalcRollValue) {
      window.ttcalcRollValue(el, newVal - prevVals[key]);
    }
    prevVals[key] = isFinite(newVal) ? newVal : null;
  }

  function updateBfcmSim(sale, revenue, effectiveProfit, cogs, referralRate, creatorPct, adsPct, nonResellableRate, returnRate, returnHandlingFee, fbt, txnFee, ship, inboundShip, storageFee, shipCharged) {
    var pEl = get('bfcmPrice'), profitEl = get('bfcmProfit'), surgeEl = get('bfcmSurge'), verdictEl = get('bfcmVerdict'), verdictTextEl = get('bfcmVerdictText');
    if (!pEl || !profitEl || !surgeEl) return;

    if (sale <= 0) {
      pEl.textContent = '$0.00';
      profitEl.textContent = '$0.00';
      surgeEl.textContent = '+0.0%';
      surgeEl.style.color = '';
      if (verdictEl && verdictTextEl) {
        verdictEl.className = 'bfcm-verdict';
        verdictTextEl.textContent = T('bfcm.sim.noPrice', 'Enter a sale price to simulate BFCM promo discounts.');
      }
      return;
    }

    var discRate = bfcmDiscountPct / 100;
    var discSale = sale * (1 - discRate);
    var discRevenue = discSale + shipCharged;

    var discReferral = discRevenue * (referralRate / 100);
    var discCreator  = discSale * creatorPct;
    var discAds      = discSale * adsPct;
    var discProfitBase = discRevenue - (discReferral + fbt + txnFee) - discCreator - cogs - ship - inboundShip - storageFee - discAds;

    var discRefundAdmin = Math.min(discReferral * R.refundAdminRate, R.refundAdminCap);
    var returnCost = cogs * nonResellableRate;
    var discReturnFee = discRefundAdmin * returnRate;
    var returnHandling = returnHandlingFee * returnRate;
    var discEffProfit = discProfitBase - returnCost - discReturnFee - returnHandling;

    pEl.textContent = fmt(discSale);
    profitEl.textContent = fmt(discEffProfit);
    rollIfChanged(pEl, 'bfcmPrice', discSale);
    rollIfChanged(profitEl, 'bfcmProfit', discEffProfit);

    if (effectiveProfit <= 0) {
      surgeEl.textContent = 'N/A';
      if (verdictEl && verdictTextEl) {
        verdictEl.className = 'bfcm-verdict verdict-danger';
        verdictTextEl.innerHTML = T('bfcm.sim.vBaseLoss', 'Warning: Baseline product is already zero or negative margin. Cutting prices will directly multiply store losses.');
      }
      return;
    }

    if (discEffProfit <= 0) {
      surgeEl.textContent = T('bfcm.sim.infLoss', '∞ (Loss)');
      surgeEl.style.color = 'var(--loss)';
      if (verdictEl && verdictTextEl) {
        verdictEl.className = 'bfcm-verdict verdict-danger';
        verdictTextEl.innerHTML = T('bfcm.sim.vDiscLoss', '<strong>Margin Collapsed</strong>: At {0}% off, your unit profit drops to {1}. No amount of volume can break even — every sale loses money!')
          .replace('{0}', bfcmDiscountPct)
          .replace('{1}', fmt(discEffProfit));
      }
      return;
    }

    surgeEl.style.color = '';
    var requiredMult = effectiveProfit / discEffProfit;
    var surgePct = (requiredMult - 1) * 100;
    surgeEl.textContent = '+' + surgePct.toFixed(1) + '%';
    rollIfChanged(surgeEl, 'bfcmSurge', surgePct);

    if (verdictEl && verdictTextEl) {
      if (surgePct > 150) {
        verdictEl.className = 'bfcm-verdict verdict-warning';
        verdictTextEl.innerHTML = T('bfcm.sim.vHighSurge', '<strong>High Volume Risk</strong>: Requires a <strong>+{0}%</strong> order surge to make regular dollar profit. Verify FBT stock capacity before running!')
          .replace('{0}', surgePct.toFixed(1));
      } else if (surgePct <= 50) {
        verdictEl.className = 'bfcm-verdict verdict-safe';
        verdictTextEl.innerHTML = T('bfcm.sim.vViable', '<strong>Viable BFCM Promo</strong>: A <strong>+{0}%</strong> sales surge is easily achievable in BFCM traffic. Great campaign pick!')
          .replace('{0}', surgePct.toFixed(1));
      } else {
        verdictEl.className = 'bfcm-verdict';
        verdictTextEl.innerHTML = T('bfcm.sim.vModerate', '<strong>Moderate Sensitivity</strong>: Requires a <strong>+{0}%</strong> order increase. Monitor ad spend and creator affiliate rates closely.')
          .replace('{0}', surgePct.toFixed(1));
      }
    }
  }

  function calc() {
    var sale       = num(get('sale').value);
    var cogs       = num(get('cogs').value);
    var ship       = num(get('ship').value);
    var creatorPct = Math.min(80, num(get('creator').value)) / 100;
    var adsPct     = num(get('ads').value) / 100;
    var returnRate = Math.min(100, num(get('returnRate').value)) / 100;
    var returnHandlingFee = num(get('returnHandlingFee').value);
    var monthlyUnits = num(get('monthlyUnits').value);
    var catSel = get('category');
    var referralRate = catSel ? parseFloat(catSel.value) : R.defaultReferralRate;
    var inboundShip = num(get('inboundShip').value);
    var storageFee  = num(get('storageFee').value);
    var resellRate  = Math.min(100, num(get('resellRate').value)) / 100;
    var shipCharged = num(get('shipCharged').value);   // shipping the buyer pays us

    if (isNaN(sale) || sale <= 0) sale = 0;

    // What the buyer actually pays us. TikTok's referral fee is charged on the buyer's total
    // payment, which includes shipping the buyer pays - its own commission policy note says
    // "buyer payment includes shipping paid by the buyer". Tax is excluded from that base, and
    // this calculator has no tax input, so revenue below is the base. See /rate-updates/.
    var revenue = sale + shipCharged;

    // 2026 TikTok Shop US fees (verified Jul 2026, multi-source)
    var referral = revenue * (referralRate / 100); // varies by category (default 6%, Jewelry/Pre-Owned 5%)
    var fbt      = window.FBT_TIERS ? window.FBT_TIERS[+get('fbtTier').value || 0].rates[+get('fbtUnits').value || 0] : 0; // FBT per unit (Seller Center rate card, Jul 13 2026)
    var txnFee   = R.transactionFee;       // flat transaction fee per order (rates.js)
    var ttsFees  = referral + fbt + txnFee;
    var creator  = sale * creatorPct;  // base = item price, NOT the buyer total (see tiktok-fee-calculator.js: the creator base excludes buyer-paid shipping)
    var ads      = sale * adsPct;
    var profit   = revenue - ttsFees - creator - cogs - ship - inboundShip - storageFee - ads;

    // Return impact: TikTok keeps 20% of the referral fee on a refund (capped at $5/SKU).
    var refundAdmin = Math.min(referral * R.refundAdminRate, R.refundAdminCap);
    // Only non-resellable returns destroy inventory, and the loss is your COST of
    // goods - not the sale price. Using the sale price overstated the loss by the
    // full margin (a $29.99 item costing $6.50 was charged $29.99 of "loss"), which
    // made healthy high-return SKUs look unprofitable.
    var nonResellableRate = returnRate * (1 - resellRate);
    var returnCost  = cogs * nonResellableRate;    // lost product cost (non-resellable only)
    var returnFee   = refundAdmin * returnRate;     // admin fee applies to all returns
    var returnHandling = returnHandlingFee * returnRate; // FBT customer return handling applies per returned unit
    var effectiveProfit = profit - returnCost - returnFee - returnHandling;

    // Monthly view
    var monthlyProfit = effectiveProfit * monthlyUnits;
    var monthlyRevenue = revenue * monthlyUnits;
    var monthlyReturns = Math.round(monthlyUnits * returnRate);

    // ROI / margin
    // Margin is measured against what the buyer pays us, not the item's list price: shipping the
    // buyer pays is revenue passing through, so dividing by the item price alone would flatter it.
    var margin = revenue > 0 ? (effectiveProfit / revenue) * 100 : 0;
    // ROI on direct costs (COGS + ship + inbound + ads + returns)
    var directCosts = cogs + ship + inboundShip + ads + returnCost + returnFee + returnHandling;
    var roiDirect = directCosts > 0 ? (effectiveProfit / directCosts) * 100 : 0;
    // ROI on all costs (direct + platform fees + storage)
    var allCosts = directCosts + ttsFees + creator + storageFee;
    var roiAll = allCosts > 0 ? (effectiveProfit / allCosts) * 100 : 0;

    get('r_sale').textContent              = fmt(sale);
    // Buyer-paid shipping is only shown once there is some - same pattern as the fee calculator's
    // hidden transaction-fee and return rows, so the default result stack is unchanged.
    var scRow = get('row_ship_charged');
    if (shipCharged > 0) {
      get('r_ship_charged').textContent = fmt(shipCharged);
      if (scRow && scRow.style) scRow.style.display = '';
    } else if (scRow && scRow.style) {
      scRow.style.display = 'none';
    }
    get('r_tts_fees').textContent           = '-' + fmt(ttsFees);
    // TikTok US retired that structure when the flat 6% rate took effect
    // (no separate charge since Apr 1, 2024), so only mention it when a non-zero value is configured.
    var lbl = get('r_tts_fees_lbl');
    if (lbl) lbl.textContent = T('calc.js.ttsFees', '- TikTok fees ({0}%{1} + FBT)')
      .replace('{0}', referralRate)
      .replace('{1}', R.transactionFee ? ' + $' + R.transactionFee.toFixed(2) : '');
    get('r_creator_fee').textContent        = '-' + fmt(creator);
    get('r_cogs').textContent               = '-' + fmt(cogs);
    get('r_ship').textContent               = '-' + fmt(ship);
    get('r_inbound_ship').textContent       = '-' + fmt(inboundShip);
    get('r_storage').textContent            = '-' + fmt(storageFee);
    get('r_ads').textContent                = '-' + fmt(ads);
    get('r_profit').textContent             = fmt(profit);
    var rMargin = document.getElementById('r_roi_margin');
    var rDirect = document.getElementById('r_roi_direct');
    var rAll    = document.getElementById('r_roi_all');
    if (rMargin) rMargin.textContent = margin.toFixed(1) + '%';
    if (rDirect) rDirect.textContent = roiDirect.toFixed(1) + '%';
    if (rAll)    rAll.textContent    = roiAll.toFixed(1) + '%';
    get('r_return_cost').textContent        = '-' + fmt(returnCost);
    get('r_return_fee').textContent         = '-' + fmt(returnFee);
    get('r_return_handling').textContent    = '-' + fmt(returnHandling);
    get('r_eff_profit').textContent         = fmt(effectiveProfit);

    // TTCalc 2.0 Verdict Hero Card Sync
    var vProfitEl = get('v_eff_profit');
    if (vProfitEl) {
      vProfitEl.textContent = fmt(effectiveProfit);
      rollIfChanged(vProfitEl, 'effProfit', effectiveProfit);
      if (effectiveProfit < 0) {
        vProfitEl.style.color = 'var(--loss, #BE123C)';
      } else if (margin < 15) {
        vProfitEl.style.color = 'var(--warn, #B45309)';
      } else {
        vProfitEl.style.color = 'var(--profit, #0F766E)';
      }
    }
    var vBadgeEl = get('v_margin_badge');
    if (vBadgeEl) {
      if (effectiveProfit <= 0) {
        vBadgeEl.className = 'fin-badge fin-badge--danger';
        vBadgeEl.textContent = margin.toFixed(1) + '% ' + T('verdict.deficit', 'Deficit');
      } else if (margin < 15) {
        vBadgeEl.className = 'fin-badge fin-badge--warning';
        vBadgeEl.textContent = margin.toFixed(1) + '% ' + T('verdict.fragile', 'Fragile Margin');
      } else {
        vBadgeEl.className = 'fin-badge fin-badge--success';
        vBadgeEl.textContent = margin.toFixed(1) + '% ' + T('verdict.healthy', 'Healthy Margin');
      }
    }
    get('r_monthly_revenue').textContent    = fmt(monthlyRevenue);
    get('r_monthly_profit').textContent     = fmt(monthlyProfit);
    get('r_monthly_returns').textContent    = T('calc.js.units', '{0} units')
      .replace('{0}', monthlyReturns);

        // SaaS Break-even math update
    var beEl = get('beMathText');
    if (beEl) {
      var eff = effectiveProfit > 0 ? effectiveProfit : profit;
      if (eff > 0) {
        var fmOrders = Math.ceil(44.10 / eff);
        var kaloOrders = Math.ceil(59.90 / eff);
        beEl.innerHTML = T('calc.js.bePositive', 'At <strong>{0}/unit</strong> net profit, FastMoss ($44.10/mo with 10% off code) pays for itself in just <strong>{1} sales/month</strong> (Kalodata: <strong>{2} sales</strong>).')
          .replace('{0}', fmt(eff))
          .replace('{1}', fmOrders)
          .replace('{2}', kaloOrders);
      } else {
        beEl.innerHTML = T('calc.js.beNegative', 'Warning: Net margin is currently zero or negative. Run product research on FastMoss to source items with >35% margin before buying stock.');
      }
    }

    // Monthly Payout Spread Simulator update
    var stdLoss = monthlyRevenue * 0.018;
    var wiseLoss = monthlyRevenue * 0.0045;
    var saved = stdLoss - wiseLoss;
    var stdEl = get('simStdLoss'), wiseEl = get('simWiseLoss'), savedEl = get('simSaved');
    var perMo = T('calc.js.perMo', ' / mo');
    if (stdEl) stdEl.textContent = '-' + fmt(stdLoss) + perMo;
    if (wiseEl) wiseEl.textContent = '-' + fmt(wiseLoss) + perMo;
    if (savedEl) {
      savedEl.textContent = '+' + fmt(saved) + perMo;
      rollIfChanged(savedEl, 'simSaved', saved);
    }

    
    // Update Phase 4 BFCM Discount Breakeven Simulator
    updateBfcmSim(sale, revenue, effectiveProfit, cogs, referralRate, creatorPct, adsPct, nonResellableRate, returnRate, returnHandlingFee, fbt, txnFee, ship, inboundShip, storageFee, shipCharged);
    hasRendered = true;
    announce(T('calc.js.profitAnnounce', 'Effective profit {0}, margin {1}%.')
      .replace('{0}', fmt(effectiveProfit)).replace('{1}', margin.toFixed(1)));
  }

  function syncPayoutTogglePill() {
    var simToggle = get('payoutSimToggle');
    var body = get('payoutSimBody');
    var pill = get('simTogglePill');
    if (!body) return;
    var isOpen = body.style.display !== 'none';
    if (simToggle) simToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (pill) pill.innerHTML = isOpen ? T('payout.sim.hide', 'Hide ▴') : T('payout.sim.toggle', 'Show ▾');
  }

  document.addEventListener('DOMContentLoaded', function () {
    var simToggle = get('payoutSimToggle');
    if (simToggle) {
      var toggleSim = function () {
        var body = get('payoutSimBody');
        if (!body) return;
        var isHidden = body.style.display === 'none';
        body.style.display = isHidden ? 'block' : 'none';
        syncPayoutTogglePill();
      };
      simToggle.addEventListener('click', toggleSim);
      simToggle.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleSim();
        }
      });
    }

    var bfcmPresets = get('bfcmPresets');
    var bfcmCustom = get('bfcmCustomPct');
    if (bfcmPresets) {
      bfcmPresets.addEventListener('click', function (e) {
        var pill = e.target && e.target.closest ? e.target.closest('.preset-pill') : null;
        if (!pill) return;
        var val = parseFloat(pill.getAttribute('data-discount'));
        if (isNaN(val)) return;
        bfcmDiscountPct = Math.min(80, Math.max(1, val));
        bfcmPresets.querySelectorAll('.preset-pill').forEach(function (p) {
          p.classList.toggle('active', p === pill);
        });
        if (bfcmCustom) bfcmCustom.value = String(bfcmDiscountPct);
        calc();
      });
    }
    if (bfcmCustom) {
      bfcmCustom.addEventListener('input', function () {
        var val = parseFloat(bfcmCustom.value);
        if (isNaN(val)) return;
        bfcmDiscountPct = Math.min(80, Math.max(1, val));
        if (bfcmPresets) {
          bfcmPresets.querySelectorAll('.preset-pill').forEach(function (p) {
            var pVal = parseFloat(p.getAttribute('data-discount'));
            p.classList.toggle('active', pVal === bfcmDiscountPct);
          });
        }
        calc();
      });
    }

    ['sale','cogs','ship','shipCharged','category','creator','ads','returnRate','returnHandlingFee','monthlyUnits','fbtTier','fbtUnits','inboundShip','storageFee','resellRate'].forEach(function (id) {
      var el = get(id);
      if (el) {
        el.addEventListener('input', function () {
          calc();
          if (window.ttcalcTrackCalculator) window.ttcalcTrackCalculator('tiktok-profit');
        });
      }
    });
    calc();
  });
  // See tiktok-fee-calculator.js: the first pass runs before the language is set.
  document.addEventListener('ttcalc:langchange', function () {
    calc();
    syncPayoutTogglePill();
  });
})();
