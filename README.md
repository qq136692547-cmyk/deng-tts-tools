# TTCalc — 100% In-Browser TikTok Shop Profit & Financial OS (Dec 2026)

[![Production Status](https://img.shields.io/badge/Production-Live-0052CC?style=flat-square)](https://ttcalc.shop/)
[![Verified Rates](https://img.shields.io/badge/Rates-Nov%201%2C%202026%20Verified-0F766E?style=flat-square)](https://ttcalc.shop/rate-updates/)
[![Privacy Guarantee](https://img.shields.io/badge/Privacy-100%25%20In--Browser%20Zero--Upload-0F766E?style=flat-square)](https://ttcalc.shop/privacy/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)

> **Zero Ads · Zero Account Required · 100% Client-Side Privacy**  
> All mathematical calculations, CSV batch imports, and financial stress simulations run entirely inside your browser. Product costs, pricing strategies, and margins never touch any remote server.

- **Production Domain**: [https://ttcalc.shop/](https://ttcalc.shop/)
- **Architecture**: Static HTML5 + Precision Daylight CSS Tokens (`design-tokens.css`) + Vanilla JavaScript (Zero build step, sub-millisecond execution).

---

## 9 Focused Financial Calculators (One Profit OS)

| Engine | Directory | Key Capabilities |
| :--- | :--- | :--- |
| **01. Fee Calculator** | [`/tools/tiktok-fee-calculator/`](https://ttcalc.shop/tools/tiktok-fee-calculator/) | Referral fees (6% / 5% fine jewelry / 3% promo), FBT fulfillment (24 tiers), creator commissions (1%–80%), $0 flat transaction fee. |
| **02. Profit Calculator** | [`/tools/tiktok-profit-calculator/`](https://ttcalc.shop/tools/tiktok-profit-calculator/) | Effective net profit per unit, margin %, direct ROI, non-resellable return losses, FBT return handling ($0.70), BFCM volume surge & FX payout simulator. |
| **03. Creator Commission** | [`/tools/tiktok-creator-commission-calculator/`](https://ttcalc.shop/tools/tiktok-creator-commission-calculator/) | Reverse-solves maximum affordable affiliate commission rate (1%–80%) at your target net margin. |
| **04. FBT Calculator** | [`/tools/tiktok-fbt-calculator/`](https://ttcalc.shop/tools/tiktok-fbt-calculator/) | Chargeable weight under the official 2 lb / 332 cu in & `÷166` rule across all 24 FBT tiers vs self-ship and 3PL quotes. |
| **05. FBT Storage** | [`/tools/tiktok-fbt-storage-calculator/`](https://ttcalc.shop/tools/tiktok-fbt-storage-calculator/) | Daily cubic-foot storage fees across all 8 age bands (first 60 days free, then `$0.03–$0.27/cu ft/day`). |
| **06. ROAS Calculator** | [`/tools/tiktok-roas-calculator/`](https://ttcalc.shop/tools/tiktok-roas-calculator/) | GMV Max break-even ROAS floor, return-corrected net profit, and 6×6 creator/return stress-testing matrix. |
| **07. Multi-SKU Batch Mode** | [`/tools/tiktok-batch-calculator/`](https://ttcalc.shop/tools/tiktok-batch-calculator/) | Client-side CSV batch analysis for 100+ SKUs simultaneously with BFCM stress test and enriched CSV export. |
| **08. DDP Landed Cost Radar** | [`/tools/tiktok-landed-cost-calculator/`](https://ttcalc.shop/tools/tiktok-landed-cost-calculator/) | Post-de minimis US customs math (MFN, Section 301 7.5%–25% incl. Jan 9, 2027 USTR exclusion window, Section 232, MPF/HMF) with 1-click transfer to Profit Calculator. |
| **09. TikTok vs Amazon FBA** | [`/tools/tiktok-vs-amazon/`](https://ttcalc.shop/tools/tiktok-vs-amazon/) | Side-by-side per-unit net profit and take-home comparison on identical SKUs. |

---

## Verified Rate Baseline (Checked Nov 21, 2026)

- **US Referral Commission**: 6% standard (5% fine jewelry / pre-owned, 3% promo); **$0** separate transaction/processing fee documented in TikTok policy; 20% refund admin fee capped at $5.00/SKU.
- **FBT Fulfillment (Nov 1, 2026 Rate Card · 24 Tiers)**:
  - Standard (≤16 lb, 19 tiers): `≤4 oz` (`$4.28`), `4–8 oz` (`$4.52`), `8–12 oz` (`$4.70`), `12–16 oz` (`$5.10`), `1–2 lb` (`$5.71`) up to `15–16 lb` (`$12.67`).
  - Large & Heavy/Bulky (16–150 lb, 5 tiers): `16–20 lb` (`$14.50`) up to `70–150 lb` (`$55.00`).
  - Customer return handling (eff. Jun 1, 2026): `$0.70/unit` (no inspection) / `$1.00/unit` (inspected).
- **Section 301 Tariff Exclusions**: USTR extended all 178 current China exclusions through **January 9, 2027** (superseded the prior Nov 9, 2026 expiry premise).
- **Visual & Print Craft**:
  - Precision Daylight surface hierarchy (`#F8F9FA` canvas, `#FFFFFF` panels, `#F1F3F5` wells) with `Plus Jakarta Sans`, `Geist`, and `JetBrains Mono` (`tabular-nums`).
  - `@media print` paper-clean executive reports.

---

## Embeddable Widgets for Publishers (`?embed=1`)

Publishers and seller educators can embed any TTCalc calculator cleanly without ads, headers, or footers:

```html
<!-- Free TikTok Shop Profit Calculator Widget -->
<iframe
  src="https://ttcalc.shop/tools/tiktok-profit-calculator/?embed=1"
  width="100%"
  height="720"
  frameborder="0"
  style="border: 1px solid #E2E6ED; border-radius: 8px; background: #FFFFFF;"
  title="TikTok Shop Profit Calculator"
></iframe>
```

---

## Local Development

Run any static HTTP server from the repository root:

```bash
# Python
python -m http.server 8000

# Node.js
npx serve .
```

---

## Deployment & Verification

- **Production Cloudflare Pages Deployment**:
  ```bash
  wrangler pages deploy . --project-name=ttcalc --branch=main
  ```
- **Live Healthcheck**:
  ```bash
  curl -s https://ttcalc.shop/ | grep "3-Second Unit Economics Workbench"
  ```

---

## License

MIT License. See [LICENSE](LICENSE) for details. Developed & maintained by L.D. Studio.
