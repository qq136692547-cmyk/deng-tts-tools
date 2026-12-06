# TTCalc Design System Specification (`DESIGN.md`)

> **System Name**: Direction 1 — Precision Daylight Ledger  
> **Target Platform**: TikTok Shop Unit Economics Workbench (`https://ttcalc.shop/`)  
> **Reference Prototype**: `D:\谷歌反重力空间\ttcalc-redesign-directions\direction-1-precision-light.html`  
> **Compliance Standard**: WCAG 2.1 AA / AAA Accessible Daylight Typography & GPU-Composited Micro-Motion

---

## 1. Visual Theme & Atmosphere

TTCalc uses **Precision Daylight Ledger** — a crisp, bright, high-contrast financial ledger interface engineered for multi-hour SKU margin modeling, spreadsheet parity, and clean PDF/print reporting.

### Core Visual Principles
- **Atmosphere**: Daylight institutional ledger (`#F8F9FA` canvas, `#FFFFFF` structured panels, `#F1F3F5` recessed input wells) anchored by crisp `#E2E6EC` / `#CBD2DC` 1px hairlines and a single authoritative Cobalt Blue (`#0052CC`) accent.
- **No Dark Neon / No Aurora**: Legacy dark-mode surfaces (`#08090a`, `#0f1115`, `#161920`), 4-color aurora hero glows, orange `#F97316` accents, neon `#38bdf8` / `#00f2fe` borders, and frosted glass `backdrop-filter` blurs are strictly banned.
- **Mathematical Honesty**: Every line, column, stacked waterfall segment, and tabular figure serves the calculation. No fake macOS traffic-light dots, no decorative serifs on financial numbers, and no pure `#000000` ink.
- **Restrained Semantic Tints**: Semantic states (profit teal, caution amber, loss crimson) pair soft daylight tints with dark, WCAG AA/AAA-compliant foreground ink and 1px tinted borders.

---

## 2. Color Palette & Token Architecture

All authoritative tokens live in `:root` inside `assets/css/design-tokens.css`.

### 2.1 Surfaces, Hairlines & Ink
```css
:root {
  /* Surfaces */
  --bg-canvas: #F8F9FA;
  --bg-panel: #FFFFFF;
  --bg-well: #F1F3F5;

  /* Hairlines & Borders */
  --border-hairline: #E2E6EC;
  --border-strong: #CBD2DC;

  /* Ink Hierarchy (Never #000000) */
  --ink-display: #0D1117;
  --ink-body: #334155;
  --ink-muted: #525E70;

  /* Primary Accent — Cobalt Blue */
  --accent: #0052CC;
  --accent-hover: #0043A8;
  --accent-tint: #EBF3FF;
  --accent-border: #B8D4FF;

  /* Semantic States */
  --profit: #0F766E;
  --profit-tint: #CCFBF1;
  --profit-border: #99F6E4;

  --warn: #B45309;
  --warn-tint: #FEF3C7;
  --warn-border: #FDE68A;

  --loss: #BE123C;
  --loss-tint: #FFE4E6;
  --loss-border: #FECDD3;

  /* Typography */
  --font-sans: 'Geist', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  --font-mono: 'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace;

  /* Radii */
  --r-tag: 2px;
  --r-ctl: 4px;
  --r-panel: 8px;

  /* Motion */
  --ease-out-ui: cubic-bezier(0.23, 1, 0.32, 1);

  /* Elevation (Restrained Daylight Ledger) */
  --shadow-panel: 0 12px 32px -12px rgba(13, 17, 23, 0.10);
  --shadow-modal: 0 20px 48px -16px rgba(13, 17, 23, 0.18);
}
```

### 2.2 Semantic Color Roles & Contrast Matrix

| Semantic Role | Foreground Ink | Surface Tint | Border | Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **Primary / Accent** | `#0052CC` (`--accent`) / `#FFFFFF` on `#0052CC` | `#EBF3FF` (`--accent-tint`) | `#B8D4FF` (`--accent-border`) | Primary buttons, active controls, focus rings, featured tool row, workbench bar (platform segment) |
| **Profit / Verified** | `#0F766E` (`--profit`) | `#CCFBF1` (`--profit-tint`) | `#99F6E4` (`--profit-border`) | Healthy margins (`>= 20%`), verified rate status badge, profit bar segment, extension strip |
| **Warning / Caution** | `#B45309` (`--warn`) | `#FEF3C7` (`--warn-tint`) | `#FDE68A` (`--warn-border`) | Thin margins (`0% < margin < 20%`), BFCM stress warnings, Gumroad workbook CTAs |
| **Loss / Risk** | `#BE123C` (`--loss`) | `#FFE4E6` (`--loss-tint`) | `#FECDD3` (`--loss-border`) | Negative net profit, fee deduction rows, unviable SKU alert, BFCM margin wipeout |
| **Creator / Secondary Bar** | `#6366F1` (bar fill only) | — | — | Stacked waterfall Creator Commission segment (non-text visual bar) |

### 2.3 Compatibility Aliases & JS Color Contract
To ensure all 58 non-protected pages, the 2 untouched protected blog articles, and all 9 calculator engines render uniformly in daylight without breaking legacy CSS hooks:

1. **CSS Token Aliases in `assets/css/design-tokens.css`**:
   - Surfaces: `--bg: var(--bg-canvas)`, `--surface: var(--bg-panel)`, `--surface-soft: var(--bg-well)`, `--paper: var(--bg-canvas)`, `--paper-deep: var(--bg-well)`, `--card: var(--bg-panel)`, `--bg-surface: var(--bg-well)`, `--bg-elevated: var(--bg-panel)`, `--c-surface: var(--bg-panel)`, `--c-surface-subtle: var(--bg-well)`
   - Borders: `--line: var(--border-hairline)`, `--line-soft: var(--border-subtle)`, `--c-border: var(--border-hairline)`, `--border-focus: var(--accent)`
   - Ink: `--ink: var(--ink-display)`, `--ink-soft: var(--ink-body)`, `--ink-dim: var(--ink-muted)`, `--muted: var(--ink-muted)`, `--c-text: var(--ink-display)`, `--c-text-muted: var(--ink-muted)`, `--text-display: var(--ink-display)`, `--text-primary: var(--ink-body)`, `--text-muted: var(--ink-muted)`
   - Accent & Semantic: `--c-accent: var(--accent)`, `--c-risk: var(--loss)`, `--font-display: var(--font-sans)`, `--font-body: var(--font-sans)`
   - Tints: `--tint-success-text: var(--profit)`, `--tint-warning-text: var(--warn)`, `--tint-danger-text: var(--loss)`, `--tint-accent-text: var(--accent)`, `--tint-success-bg: var(--profit-tint)`, `--tint-warning-bg: var(--warn-tint)`, `--tint-danger-bg: var(--loss-tint)`, `--tint-accent-bg: var(--accent-tint)`, `--tint-success-border: var(--profit-border)`, `--tint-warning-border: var(--warn-border)`, `--tint-danger-border: var(--loss-border)`, `--tint-accent-border: var(--accent-border)`
2. **JS Semantic Color Contract**:
   - Dynamic inline styles in `assets/js/tiktok-profit-calculator.js` and `assets/js/batch-calculator.js` MUST use `var(--loss)`, `var(--warn)`, and `var(--profit)` instead of legacy dark hexes (`#ef4444`, `#f87171`, `#fbbf24`, `#34d399`).
3. **Lead Modal CTA Contrast Contract**:
   - `#btnDownloadMasterWorkbook` MUST use `background: var(--accent); color: #FFFFFF;` (never `#0f172a` dark text on Cobalt `#0052CC`).
   - Gumroad secondary CTAs in lead modals MUST use daylight `--warn-tint` (`#FEF3C7`), `--warn` (`#B45309`) text, and `--warn-border` (`#FDE68A`).
4. **Chrome & PWA Theme Metadata**:
   - HTML `<meta name="theme-color" content="#F8F9FA" />`
   - `manifest.webmanifest`: `"background_color": "#F8F9FA"`, `"theme_color": "#0052CC"`

---

## 3. Typography & Self-Hosted `@font-face`

### 3.1 Self-Hosted Font Loading
All UI and numeric fonts are self-hosted in `/assets/fonts/` (`font-display: swap`, zero third-party Google Fonts requests):
- `Geist` (`geist-latin.woff2`, `geist-latin-ext.woff2`): variable weight `100 900`
- `Geist Mono` (`geist-mono-latin.woff2`, `geist-mono-latin-ext.woff2`): variable weight `100 900`
- Legacy `Newsreader` italic display serif rules are retired from UI headings and calculator chrome so all headlines, prose, and ledgers align on `Geist` + `Geist Mono`.

### 3.2 Tabular Numeric Discipline
Every numeric readout, input, select, table numeric cell, and badge enforces:
```css
.num, input[type="number"], select, .mono,
.val, .kpi-val, .verdict-num, .verdict-hero-num,
td.num, td.col-num, .calc-result-row .val {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums lining-nums;
}
```

### 3.3 Type Scale
| Level | Size | Weight | Line Height | Tracking | Stack | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero H1** | `clamp(2rem, 3.6vw, 2.95rem)` | `700` | `1.08` | `-0.03em` | `--font-sans` | Homepage hero headline (`max-width: 16ch`) |
| **Inner H1** | `clamp(1.75rem, 3vw, 2.35rem)` | `700` | `1.14` | `-0.025em` | `--font-sans` | Calculators, blog articles, utility pages |
| **Section H2** | `clamp(1.35rem, 2.5vw, 1.9rem)` | `700` | `1.15` | `-0.025em` | `--font-sans` | Directory, reality breakdown, FAQ, article sections |
| **Verdict Big Stat** | `1.95rem–2.8rem` | `700` | `1.05` | `-0.03em` | `--font-mono` | Workbench net profit, `31.1%` reality metric, calculator hero verdict |
| **Body Prose** | `0.95rem–1.02rem` (`15–16.5px`) | `400` | `1.6`–`1.68` | `0` | `--font-sans` | Ledes, article copy, FAQ answers |
| **Inputs & Table Cells** | `0.85rem` (`13.6px`) | `500–600` | `1.4` | `0` | `--font-mono` / `--font-sans` | Form controls, ledger rows, FBT rate tables |
| **Status Tags & Badges** | `0.72rem–0.76rem` | `600` | `1.2` | `0` | `--font-mono` | Rate status pill, margin/ROAS pill, hub tag |

---

## 4. Geometry, Elevation & Iconography

### 4.1 Strict Radius Scale
- `--r-tag: 2px`: Status pills, margin/ROAS verdict badges, category tags, stacked bar tracks
- `--r-ctl: 4px`: Buttons, inputs, selects, language toggle, nav CTAs, directory icon tiles
- `--r-panel: 8px`: Workbench card, calculator panes, reality card, benchmark hub card, modals

### 4.2 Restrained Elevation & Hairlines
- Structural separation relies on `1px solid var(--border-hairline)` (`#E2E6EC`) and `1px solid var(--border-strong)` (`#CBD2DC`), not drop shadows.
- `--shadow-panel` (`0 12px 32px -12px rgba(13, 17, 23, 0.10)`) is reserved exclusively for primary interactive workbenches (`.workbench`, `.calc-window`).
- `--shadow-modal` (`0 20px 48px -16px rgba(13, 17, 23, 0.18)`) is reserved for `.lead-modal-card`.

### 4.3 1.5px Stroke Monochrome SVG Iconography
- **Zero UI emojis**: No pictographic emojis (`🧩`, `🛡️`, `⚡`, `🚨`, `🚀`, `⚠️`, `✅`, `💡`, `📁`, `📤`, `🗑️`, `🔥`, `🛃`, `🖨️`, `📥`, `💳`, `🏷️`, `🎉`, `⭐`, `❌`, `&#9989;`, `&#10060;`) and no UI status symbol glyphs (`★`, `✓`, `☐`) anywhere in non-protected HTML, JS, or CSS.
- **Standard Icon Spec**:
  ```html
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">...</svg>
  ```
- **i18n Isolation**: Icons MUST always be placed *outside* `<span data-i18n="...">` leaf nodes so `el.textContent = dict[key]` never destroys an `<svg>`.
- **Brand Mark (`favicon.svg` & `logo.svg`)**: Cobalt Blue `#0052CC` rounded-square ledger mark (`rx="6"`, `stroke-width="2"`) with crisp `#FFFFFF` geometric calculator strokes (no rainbow cyan/purple/pink gradients).

---

## 5. Layout Architecture & Components

### 5.1 Sticky Daylight Header (`.site-header`)
- `min-height: 64px` (`background: var(--bg-panel)` `#FFFFFF`, `border-bottom: 1px solid var(--border-hairline)`) — solid surface, zero `backdrop-filter`.
- Left: `.logo` / `.brand` (`logo.svg` + `TTCalc`).
- Right: `.main-nav` with root-relative links, optional `.nav-cta` (`/go/extension`), and `#lang-toggle.lang-toggle` button (`border: 1px solid var(--border-strong)`).
- Mobile nav behavior (`<= 720px`): compact single-row horizontally scrollable `.main-nav` (`flex-wrap: nowrap; overflow-x: auto`) keeping sticky header height compact (`<= 84px`).

### 5.2 Homepage Architecture (`index.html`, `home-v5.css`)
1. **Above-the-Fold Workbench Hero (`.hero` -> `.hero-grid`)**:
   - Left column (`0.88fr`): `.hero-status` verified rate pill (`#CCFBF1` / `#0F766E`), `<h1>`, `.hero-lede`, `.hero-actions` (Primary `Calculate Unit Profit`, Secondary `2026 Statistics Hub`, Extension link), and 3-column `.hero-metrics` strip (`24 Tiers`, `6% / 5%`, `100% Local`).
   - Right column (`1.12fr`): Interactive `.workbench` (`3-Second Unit Economics Workbench`) with `.wb-head`, `.wb-inputs` (`#d1Price`, `#d1Cogs`, `#d1Cat`, `#d1Fbt` mapped 1:1 with `data-tier="0..23"`, `#d1Creator`, `#d1Return`), `.wb-output` (`#d1Net`, `#d1Badge`, 5 ledger rows, 4-segment `.waterfall-bar`), and `.wb-foot` carry-over link (`#d1CarryLink`).
2. **2-Column Hairline Tool Directory (`.tool-directory`)**:
   - Zero repeated eyebrows or repetitive rounded bento cards.
   - `2×4` hairline-bordered grid of the 8 core calculators + 9th full-width `.dir-item.featured-span` (`#EBF3FF` tint) for `TikTok Shop vs Amazon FBA Profit Comparison`.
3. **31.1% Reality Horizontal Breakdown (`.reality-grid`)**:
   - Left: `.reality-card` showing `31.1%` total fee stack on a $30 SKU, 4-segment `.reality-bar`, and `.reality-table` (`6.0%` / `$1.80` referral, Tier 2 `$4.52` FBT, `10.0%` / `$3.00` creator = `$9.32` / `31.1%`).
   - Right: Concise prose on why Seller Center P&L surprises sellers + CTA to `/rate-updates/`.
4. **Benchmarks & FAQ Split (`.bottom-split`)**:
   - Left: Pinned `.hub-highlight` card for `/blog/tiktok-shop-fees-statistics-2026/` (`Primary Dataset · Dec 2026`) + 4 hairline `.guide-list` links.
   - Right: 4-item `.faq-list` `<details>` accordion synced 1:1 with `FAQPage` JSON-LD.

### 5.3 Calculator Workbench & Analytical Deck (`site.css`)
- **Inputs & Selects**: `height: 38px–40px`, `background: var(--bg-canvas)` or `var(--bg-well)`, `border: 1px solid var(--border-strong)`, `border-radius: var(--r-ctl)`, `:focus-visible` `outline: 2px solid var(--accent); outline-offset: 2px;`.
- **Desktop Split-Pane (`.calc-window`)**: Parameter inputs on the left, sticky `.calc-results` ledger on the right (`max-height: calc(100vh - 96px)` on desktop so nothing clips on 13–14" laptops).
- **Full-Width Analytical Deck**: 6×6 ROAS/margin stress heatmaps (`.stress-matrix-container`), `.bfcm-discount-sim`, and `.payout-spread-sim` sit below the split-pane with generous cell widths and `.table-scroll` safety.
- **Mobile Sticky HUD (`.sticky-result`)**: Solid `#FFFFFF` surface with `1px solid var(--border-strong)` top border and `--shadow-panel` (no `backdrop-filter`).

### 5.4 Protected-Page Compatibility Contract
`assets/css/site.css` MUST style all classes present in the 2 untouched protected blog HTML files (`active`, `answer`, `author`, `blog-post`, `button`, `calc-badge`, `container`, `copyright`, `data-table`, `dim`, `faq`, `footer-grid`, `footer-privacy-badge`, `header-inner`, `lang-toggle`, `logo`, `main-nav`, `num`, `post-cta`, `post-lede`, `post-meta`, `post-nav`, `quick-answer`, `quick-answer-label`, `read-time`, `related-card`, `related-grid`, `related-posts`, `sep`, `sign`, `site-footer`, `site-header`, `skip-link`, `source-note`, `table-scroll`) with high-contrast daylight ledger surfaces and ink.

---

## 6. GPU-Composited Micro-Motion & Accessibility Rules

1. **Cross-Document View Transitions & 2px Scroll Progress Bar**:
   ```css
   @media (prefers-reduced-motion: no-preference) {
     @view-transition { navigation: auto; }
     @supports (animation-timeline: scroll()) {
       .scroll-progress {
         display: block;
         position: fixed;
         top: 0;
         left: 0;
         right: 0;
         height: 2px;
         background: var(--accent);
         transform-origin: left center;
         transform: scaleX(0);
         z-index: 200;
         pointer-events: none;
         animation: progressGrow linear both;
         animation-timeline: scroll(root block);
       }
       @keyframes progressGrow {
         from { transform: scaleX(0); }
         to { transform: scaleX(1); }
       }
     }
   }
   ```
   - Never apply `border:` shorthand to `.scroll-progress` or `1px` `scaleX()` indicator bars.
2. **Safe Scroll Reveals (Progressive Enhancement, Never `opacity: 0`)**:
   ```css
   @media (prefers-reduced-motion: no-preference) {
     @supports ((animation-timeline: view()) and (animation-range: entry)) {
       .section-reveal, [data-reveal] {
         animation: gentleLift linear both;
         animation-timeline: view();
         animation-range: entry 0% entry 28%;
       }
       @keyframes gentleLift {
         from { opacity: 0.35; transform: translateY(10px); }
         to { opacity: 1; transform: translateY(0); }
       }
     }
   }
   ```
3. **Tactile Press & Hover Isolation**:
   - Interactive buttons (`.btn:active`, `.lang-btn:active`, `.lang-toggle:active`, `.copy-results-btn:active`, `.btn-batch:active`, `.preset-pill:active`, `.btn-bfcm-stress:active`) use `{ transform: scale(0.97); }`.
   - Hover translations (e.g., `.dir-item:hover .dir-arrow { transform: translateX(3px); }`) are wrapped inside `@media (hover: hover) and (pointer: fine)`.
   - Transitions animate only explicit GPU/paint-light properties (`transform`, `opacity`, `background-color`, `border-color`, `color`, `width` on `.wf-seg`).
4. **Reduced Motion**:
   ```css
   @media (prefers-reduced-motion: reduce) {
     *, *::before, *::after {
       animation: none !important;
       transition: none !important;
     }
     .scroll-progress { display: none; }
   }
   ```
5. **Print Mode (`@media print`)**:
   - Forces pure white paper (`#FFFFFF`), `#0D1117` ink, `#CBD2DC` borders, and hides `.site-header`, `.site-footer`, `.scroll-progress`, `.consent-bar`, `.sticky-result`, `.calc-actions`, `.copy-results-btn`, `.btn-lead-sheets`, `.payout-spread-sim`, `.nextstep`, `.related-posts`, and `#ttcalcExtStrip`.

---

## 7. Strict Anti-Patterns (Automated CSS & Markup Audit)

The following patterns MUST register **0 hits** across `assets/css/*.css`, non-protected HTML `<style>` blocks, and JS-injected styles:
1. `0` `infinite` animations
2. `0` `backdrop-filter` / `-webkit-backdrop-filter`
3. `0` `transition: all`
4. `0` `box-shadow` inside `transition:` declarations
5. `0` `#000000` or `#000`
6. `0` `#F97316` legacy orange
7. `0` `[data-reveal] { opacity: 0 }` or `@keyframes` starting at `opacity: 0`
8. `0` `border:` shorthand on `1px`/`2px` `scaleX()` indicator bars
9. `0` UI emojis or status glyphs (`★`, `⭐`, `✓`, `☐`, `&#9989;`, `&#10060;`) in non-protected files
10. `0` `data-i18n` attributes attached to non-leaf nodes (`el.children.length > 0`)

---

## 8. Responsive Breakpoints

| Breakpoint | Width | Layout Strategy |
| :--- | :--- | :--- |
| **Desktop** | `> 980px` | 2-column hero workbench (`0.88fr / 1.12fr`), 2-column hairline tool directory, split-pane calculator workbench with sticky results (`max-height: calc(100vh - 96px)`). |
| **Tablet / Narrow Laptop** | `<= 980px` | Hero workbench, tool directory, reality breakdown, and bottom split collapse to single column; calculator split-pane stacks cleanly; `.main-nav` secondary link compaction scoped to `body.home`. |
| **Mobile** | `<= 560px` | `16px` container padding, single-column workbench inputs and hero metrics, mobile sticky `.sticky-result` bottom bar when `.calc-results` scrolls out of view, `0` horizontal overflow (`scrollWidth <= innerWidth`). |
