# TTCalc Site Architecture & Preserved Contracts (`SITE.md`)

> **Repository**: `D:\Codex\projects\deng-tts-tools` (`https://ttcalc.shop/`)  
> **Hosting & Edge**: Cloudflare Pages + Pages Functions (`functions/_middleware.js`, `functions/api/lead.js`)  
> **Related Spec**: `D:\Codex\projects\deng-tts-tools\DESIGN.md` (Direction 1: Precision Daylight Ledger)

---

## 1. Hard Operational Red Lines

1. **Two Protected Blog Files — NEVER MODIFY (`0` bytes `git diff` required)**:
   - `blog/best-tiktok-shop-product-research-tools-2026/index.html`
   - `blog/best-tiktok-shop-ad-spy-tools-2026/index.html`
   - Both pages continue to consume `assets/css/site.css`, `assets/css/design-tokens.css`, `assets/js/i18n.js`, `assets/js/translations.js`, `assets/js/consent.js`, and `assets/js/ux.js` cleanly without any edits to their HTML.
2. **No Unauthorized Deployments**: Do NOT run `git push` or `wrangler pages deploy` without explicit user confirmation after local preview walkthrough.
3. **Storage & Tooling Boundary (`C:\` Zero-Write Rule)**: All QA harnesses, browser profiles, execution plans, and scratch files live strictly under `D:\谷歌反重力空间\` or `D:\Codex\projects\deng-tts-tools`. Never install packages or write temp outputs to `C:\`.

---

## 2. Exact HTML & Asset Inventory (`65` Total `.html` Files)

| Category | Count | Exact Paths |
| :--- | :---: | :--- |
| **Protected Blog Files (Read-Only / Untouched)** | **2** | `blog/best-tiktok-shop-product-research-tools-2026/index.html`, `blog/best-tiktok-shop-ad-spy-tools-2026/index.html` |
| **Non-Indexable / Verification HTML** | **4** | `404.html` (`noindex, follow`), `extension-welcome/index.html` (`noindex, follow`), `sponsor/index.html` (`noindex, follow`), `google549b561c38ba8bae.html` (Google verification token — leave untouched) |
| **Non-Protected Indexable: Top-Level & Utility** | **10** | `index.html`, `about/index.html`, `affiliate-disclosure/index.html`, `contact/index.html`, `embed/index.html` (`index, follow`, in `sitemap.xml`), `fastmoss-discount/index.html`, `fee-schedule/index.html`, `privacy/index.html`, `rate-updates/index.html`, `terms/index.html` |
| **Non-Protected Indexable: Tools** | **10** | `tools/index.html`, `tools/tiktok-batch-calculator/index.html`, `tools/tiktok-creator-commission-calculator/index.html`, `tools/tiktok-fbt-calculator/index.html`, `tools/tiktok-fbt-storage-calculator/index.html`, `tools/tiktok-fee-calculator/index.html`, `tools/tiktok-landed-cost-calculator/index.html`, `tools/tiktok-profit-calculator/index.html`, `tools/tiktok-roas-calculator/index.html`, `tools/tiktok-vs-amazon/index.html` |
| **Non-Protected Indexable: Blog** | **39** | `blog/index.html` + 38 non-protected `blog/*/index.html` articles (41 total under `blog/` including the 2 protected files) |
| **Total Non-Protected Indexable Pages** | **59** | `10 + 10 + 39 = 59` (`57` URLs listed in `sitemap.xml`: 4 legal/disclosure pages `affiliate-disclosure/`, `contact/`, `privacy/`, `terms/` are omitted from `sitemap.xml`, while the `2` protected blog files are included) |
| **Total `.html` Files in Repo** | **65** | `59 + 4 + 2 = 65` |

### Core Infrastructure & Static Asset Files
- **Stylesheets (`3`)**: `assets/css/design-tokens.css`, `assets/css/site.css`, `assets/css/home-v5.css`
- **Fonts (`assets/fonts/`)**: `geist-latin.woff2`, `geist-latin-ext.woff2`, `geist-mono-latin.woff2`, `geist-mono-latin-ext.woff2` (plus legacy `newsreader-*.woff2` files left in folder if unused)
- **Shared JS (`8`)**: `assets/js/consent.js`, `assets/js/i18n.js`, `assets/js/translations.js`, `assets/js/ux.js`, `assets/js/workspace.js`, `assets/js/rates.js`, `assets/js/fbt-rates.js`, `assets/js/copy-results.js` (deprecated stub)
- **Calculator Engines (`9`)**: `assets/js/tiktok-fee-calculator.js`, `assets/js/tiktok-profit-calculator.js`, `assets/js/tiktok-roas-calculator.js`, `assets/js/tiktok-fbt-calculator.js`, `assets/js/tiktok-fbt-storage-calculator.js`, `assets/js/tiktok-creator-commission-calculator.js`, `assets/js/batch-calculator.js`, `assets/js/landed-cost.js`, `assets/js/tiktok-vs-amazon.js`
- **Images & Icons**: `assets/images/favicon.svg`, `assets/images/logo.svg`, `assets/images/og-default.jpg`, `assets/images/workbook-cover-2026.png`, `assets/icons/icon-192.png`, `assets/icons/icon-512.png`, `assets/icons/icon-512-maskable.png`, `apple-touch-icon.png`, `favicon.ico`
- **Data, PWA & Edge**: `data/tiktok-shop-2026.json`, `manifest.webmanifest`, `sw.js`, `functions/_middleware.js`, `functions/api/lead.js`, `_headers`, `_redirects`, `.assetsignore`, `robots.txt`, `sitemap.xml`, `llms.txt`

---

## 3. Bilingual i18n Contract (`i18n.js` & `translations.js`)

### 3.1 Language Toggle & Runtime Behavior
- **Toggle Button**: `<button id="lang-toggle" class="lang-toggle" aria-label="切换到中文">中文</button>` MUST be present in `.main-nav` on all **58 i18n-enabled non-protected HTML pages** (`65` total − `2` protected − `5` exempt = `58`, with `404.html` and `sponsor/index.html` included).
- **5 Exempt Non-Protected HTML Files**:
  1. `extension-welcome/index.html` (English-only welcome page; does not load `translations.js` / `i18n.js`)
  2. `google549b561c38ba8bae.html` (Google verification token)
  3. `blog/section-301-exclusions-extended-january-2027/index.html` (English-only)
  4. `blog/tiktok-shop-fbt-large-item-tiers-november-2026/index.html` (English-only)
  5. `blog/tiktok-shop-fees-by-country-2026/index.html` (English-only)
- **URL, Storage & Event Contract**: `i18n.js` reads `?lang=zh|en`, persists `localStorage['ttcalc_lang']`, mirrors `?lang=zh` via `history.replaceState`, updates `document.documentElement.lang`, and dispatches `ttcalc:langchange` on `document` after applying translations.
- **Zero Han Characters in English Source**: No Chinese characters may appear in any non-protected `.html` file outside `#lang-toggle` (`中文` / `aria-label="切换到中文"`).

### 3.2 `data-i18n*` Leaf-Node Guardrail
`i18n.js` enforces an architectural guardrail that skips any `[data-i18n]` element with `el.children.length > 0` and logs a console warning. Therefore:
- `data-i18n` MUST ONLY sit on pure text leaf nodes (`el.children.length === 0`), never wrapping `<svg>`, `<a>`, `<strong>`, or `<code>`.
- Inline HTML markup requiring translation MUST use `data-i18n-html`.
- Input placeholders and titles MUST use `data-i18n-placeholder` and `data-i18n-title`.
- Any SVG icon next to a translated label MUST sit outside the `<span data-i18n="...">` leaf element.

### 3.3 Shared-Key Non-Mutation Rule & Frozen Homepage Keys
- Existing `translations.js` keys shared across inner pages (`a11y.skip`, `nav.*`, `footer.*` [with `🛡️ ` stripped from `footer.privacyBadge`], `home.preview.sale`, `tool.1.title`, `tools.cc.h1`, `tools.fbt.h1`, `tools.sto.h1`, `tool.3.title`, `card.2.title`, `section.faq`) MUST NOT be altered in meaning for `index.html`.
- `index.html` uses the frozen homepage key set (`hero.status`, `hero.ctaHub`, `hero.m1Val`..`hero.m3Lbl`, `wb.*`, `dir.openHub`, `reality.*`, `hub.*`) alongside existing shared keys (`a11y.skip`, `nav.*`, `hero.title1`, `hero.title2`, `hero.lede`, `hero.cta1`, `hero.ext`, `tools.headline`, `tools.sub`, `tool.1..6.*`, `tools.cc.*`, `tools.fbt.*`, `tools.sto.*`, `faq.*`, `home.v5faq.*`, `footer.*`).

---

## 4. Calculator DOM IDs, Carry-Over & Telemetry Contracts

### 4.1 Cross-Tool URL Carry-Over (`window.TTCALC_CARRY_GROUPS` in `ux.js`)
Every `.nextstep-card` link and homepage workbench carry-over link preserves these parameter groups:
- `['salePrice', 'sale']`, `['creatorRate', 'creator']`, `['cogs']`, `['category']`, `['fbtTier']`, `['fbtUnits']`, `['returnRate']`, `['returnHandlingFee']`, `['resellRate']`, `['ship']`, `['shipAmz']`, `['shipTts']`, `['ads']`, `['adsAmz']`, `['adsTts']`, `['roas']`, `['monthlyUnits']`, `['inboundShip']`, `['storageFee']`, `['amzFulfillRate']`, `['amzRefRate']`, `['amzPlacement']`, `['amzLowInv']`, `['amzFuelPct']`.
- **Homepage Workbench 1:1 `fbtTier` Mapping**: On `index.html`, `#d1Fbt` options MUST carry exact `data-tier` indices (`0..23` matching `window.FBT_TIERS` in `assets/js/fbt-rates.js`) rather than raw `selectedIndex` on a subset, so `&fbtTier=` maps 1:1 to `/tools/tiktok-profit-calculator/#fbtTier`.
- **Homepage Workbench Zero-Price Guard & Localization**: When `#d1Price <= 0`, `#d1BarPlat`, `#d1BarCre`, `#d1BarCogs`, and `#d1BarProf` widths MUST reset to `0%`. Workbench JS MUST listen to `ttcalc:langchange` and format `#d1Badge` via `window.ttcalcT(...)`.

### 4.2 Preserved Calculator, Workspace, Simulator & Modal DOM IDs
- **Workspace Bar** (`tools/tiktok-profit-calculator/index.html` + `workspace.js`): `#wsName`, `#wsSave`, `#wsLink`, `#wsList`.
- **Report & Lead Modal** (`ux.js` + `functions/api/lead.js`): `#btnPrintReport`, `#btnOpenSheetsModal`, `#sheetsLeadModal`, `#modalClose`, `#modalBackdrop`, `#leadSheetsForm`, `#leadEmail`, `#btnSubmitLead`, `#leadSuccessBox`, `#leadErrorBox`, `#btnDownloadMasterWorkbook`, `POST /api/lead`.
- **Profit Simulators & Verdict**: `#payoutSpreadSim`, `#payoutSimToggle`, `#payoutSimBody`, `#simTogglePill`, `#simStdLoss`, `#simWiseLoss`, `#simSaved`, `#bfcmDiscountSim`, `#bfcmPresets`, `#bfcmCustomPct`, `#bfcmPrice`, `#bfcmProfit`, `#bfcmSurge`, `#bfcmVerdict`, `#bfcmVerdictText`, `#verdictHeroCard`, `#v_eff_profit`, `#v_margin_badge`.
- **Live Output Regions**: `#calcSummary`, all `#r_*` output elements across all 9 calculators, and `#stressTableBody` on `tools/tiktok-roas-calculator/index.html`.
- **Input Bounds Contract**:
  - Creator commission inputs (`#creator` in Profit, ROAS, vs Amazon; `#creatorRate` in Fee; dynamic `commPct` in `batch-calculator.js`; `creatorCommission.max` in `data/tiktok-shop-2026.json`) MUST use `min="0" max="80"` (`0.8` in JSON), matching TikTok Shop's `1%–80%` official range.
  - Return rate inputs (`#returnRate` and dynamic `returnPct` in `batch-calculator.js`) MUST use `min="0" max="50"`.
  - Non-negative monetary/rate inputs (`#sale`, `#cogs`, `#ship`, `#shipAmz`, `#shipTts`, `#amzFulfillRate`, `#amzRefRate`, `#amzPlacement`, `#amzLowInv`) MUST declare `min="0"`.

### 4.3 Extension Funnel (`ux.js`)
- `#ttcalcExtStrip`: Placed immediately after `.calc-window` (0 CLS), styled in Daylight Precision (`var(--profit-tint)`, `var(--profit-border)`, `var(--ink-display)`, CTA `var(--profit)`), using a 1.5px stroke monochrome SVG icon.
- `extension_cta_click` telemetry: `ux.js` checks `extLink.closest('.hero, .v5-hero')` so hero clicks report `placement: 'hero'`.
- Footer injection: `.site-footer .footer-col ul` structure MUST be preserved on `index.html` and inner pages so `ux.js` appends the `Chrome Side Panel Extension` link without duplication.

---

## 5. Edge, Embed, Analytics, Redirects & PWA Contracts

1. **`?embed=1` Iframe Mode**:
   - `_headers` serves `Content-Security-Policy: frame-ancestors *` on `/*`.
   - `ux.js` (and inline `<head>` script on calculators) adds `.embed-mode` on `<html>`, hiding `.site-header`, `.site-footer`, `.consent-bar`, `.quick-answer`, `.nextstep`, `.skip-link`, `main > .container > section`, and `.sticky-result`, and appends `.embed-footer-badge` (with 1.5px SVG instead of `⚡`).
2. **GA4 & Consent (`consent.js`)**:
   - `<script>window.__ttcalcGA='G-GZBDCFNMTN';</script>` preserved on tracked pages.
   - `consent.js` respects server-injected `<html data-consent-region="strict|row">`, `ttcalc_consent_v1`, `ttcalcTrackEvent`, and `ttcalcTrackCalculator`.
3. **Cloudflare Pages Middleware (`functions/_middleware.js`)**:
   - Preserves `www.ttcalc.shop` -> `https://ttcalc.shop` 301 redirect (keeping path & query).
   - Injects `data-consent-region` (`row` for allowlisted countries, `strict` default including EEA/UK/CH/unknown) and Cloudflare Web Analytics beacon (`token: ed2db13b373047feb2557546d33ae13e`, skipped when `?embed=1`).
4. **Redirects (`_redirects`)**:
   - Preserves all 301 consolidation rules (`/tools/tiktok-product-photo/*`, `/blog/tiktok-shop-profit-calculator-guide/`, `/blog/tiktok-shop-vs-amazon-fba/`, `/blog/tiktok-shop-section-301-tariff-exclusions-expiring-2026/`, defensive `/404` rules) and all `/go/*` forwarding routes (`/go/fastmoss`, `/go/kalodata`, `/go/discount`, `/go/wise`, `/go/payoneer`, `/go/worldfirst`, `/go/workbook`, `/go/sheets-master`, `/go/extension`, `/go/chrome`).
5. **Service Worker (`sw.js`)**:
   - Currently at `VERSION = 'v2026-12-07-ttcalc6'` (cleaning old `ttcalc-*` caches on activate) while keeping precache URLs (`/assets/css/site.css?v=20261207`, `/assets/css/design-tokens.css?v=20261207`, `/assets/js/rates.js?v=20261207`, `/assets/js/fbt-rates.js?v=20261207`) and network-first HTML/JS + stale-while-revalidate asset strategy.

---

## 6. Verified 2026 US Rate Constants & Copy Integrity

All pages MUST keep figures 100% aligned with `assets/js/rates.js`, `assets/js/fbt-rates.js`, and `data/tiktok-shop-2026.json` (zero fabricated rates or dates):
- **Effective / Verified Dates**: FBT rate card effective `2026-11-01`; referral rate effective `2024-04-01`; manual cross-check `2026-11-21`.
- **Referral & Transaction Fees**: `6%` standard (`5%` Fine Jewelry & Pre-Owned; `3%` collectibles portion over `$10,000`); `$0` separate transaction fee.
- **FBT Fulfillment**: `24` tiers from `<=4 oz` (`$4.28`) to `70–150 lb` (`$55.00`), multi-unit rates down to `$1.56/unit`; `$0` Q4 peak surcharge; May 2026 `2 lb / 332 in³` dimensional-weight threshold (`÷166`); `$0.20` TX regional placement; `$0.70` inventory exit removal.
- **FBT Storage & Returns**: `60-day` free storage, then 6 aged daily tiers `$0.03–$0.27/cu ft/day` (`0.001 cu ft/SKU/day` minimum); June 1, 2026 return handling `$0.70` (no inspection) / `$1.00` (with inspection) + `20%` refund admin fee capped at `$5.00/SKU`.
- **Creator Commission**: `1%–80%` official allowable range (`~13%` third-party average, always attributed as third-party).
- **Section 301 Tariffs**: `178` exclusions extended to `Jan 9, 2027` (USTR Nov 6, 2026).
- **Zero Reddit References**: Never mention or link to Reddit in copy or code.

---

## 7. SEO, Meta Description & Structured Data Contracts

1. **Meta Description Length (`140–160` characters)**:
   - Every one of the **59 non-protected indexable pages** MUST have `<meta name="description" ...>` strictly between `140` and `160` characters (both raw attribute text and HTML-decoded).
   - Required remediations:
     - `blog/tiktok-shop-fbt-large-item-tiers-november-2026/index.html` (`70` -> `145–158` chars)
     - `blog/tiktok-shop-fees-statistics-2026/index.html` (`161` -> `145–158` chars)
     - `tools/tiktok-profit-calculator/index.html` (`164` -> `145–158` chars)
2. **Homepage Structured Data & Freshness**:
   - `index.html` `FAQPage` JSON-LD MUST contain all **4** visible FAQs (`4/4` parity).
   - `index.html` `<meta name="date">`, `<meta http-equiv="last-modified">`, and `sitemap.xml` `/` `<lastmod>` updated to `2026-12-06` (without altering official rate effective dates in copy).
3. **Cache-Busting Consistency**:
   - All modified M4/M5/M6 and new HTML pages standardize CSS/JS query strings to `?v=20261207` with zero duplicate `<link rel="stylesheet">` tags.
