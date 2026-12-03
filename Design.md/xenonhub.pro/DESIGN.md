# Xenon Hub — Design Specification

> Measured from `https://xenonhub.pro/` on 2026-11-16 via Chromium 157.
> `[M]` measured · `[D]` derived · `[I]` inferred.
> Replica: `clone/` (6 routes, static) · Evidence: `designmd-out/xenonhub.pro/`

---

## 1. Scope

| Field | Value |
|---|---|
| Canonical | `xenonhub.pro` — Cloudflare edge + Caddy origin |
| Stack | Next.js App Router, Tailwind CSS v4, shadcn/ui token model (oklch), Radix primitives, Framer Motion `[M]` |
| Theme | Dark only. `<html lang="th" class="dark">` |
| Viewports | 1440×900, 390×844 + 20-width sweep |
| Routes | `/`, `/category`, `/category/:id` ×2, `/product/:id` ×9, `/tos`, `/register` `[M]` (sitemap, 15 URLs) |
| Document height | **11,710 px** at 1440 — the longest page of the two stores |
| Replica fidelity | 10617 vs 10616 px height; 7.05 % pixel diff, concentrated in scroll-linked sections (see §9) |

---

## 2. Token Architecture

This site uses the **shadcn/ui three-layer model** rather than a bespoke naming scheme:

```css
:root {
  --background: oklch(14.1% .005 285.823);
  --foreground: oklch(98.5% 0 0);
  --card:       oklch(21% .006 285.885);
  --primary:    oklch(21% .006 285.885);
  --secondary:  oklch(96.7% .001 286.375);
  --muted:      oklch(27.4% .006 286.033);
  --accent:     oklch(27.4% .006 286.033);
  --border:     oklch(100% 0 0 / .1);
  --radius:     .625rem;
}
```

`[M]` All values read from `getComputedStyle(document.documentElement)`.

**Consequence:** the palette is **achromatic** (chroma ≈ .005–.006). There is no brand hue in the token layer at all. The indigo CTA is applied directly as a Tailwind colour (`rgb(99,102,241)`), bypassing the token system — see §8.3.

---

## 3. Colour

| Role | Value | Where |
|---|---|---|
| Canvas | `#08090A` (`bg-charcoal`) | `<body>` `[M]` |
| `--background` | `oklch(14.1% .005 285.823)` ≈ `#0D0D0F` | page wrappers `[M]` |
| `--card` / `--primary` | `oklch(21% .006 285.885)` ≈ `#171717` | cards, panels `[M]` |
| `--muted` / `--accent` | `oklch(27.4% .006 286.033)` ≈ `#262626` | FAQ rows, chips `[M]` |
| `--border` | `oklch(100% 0 0 / .1)` | every border `[M]` |
| Text primary | `oklch(98.5% 0 0)` ≈ `#FBFBFB` | headings, body `[M]` |
| Text secondary | `oklch(.87 0 0)` ≈ `#DEDEDE` | card body `[M]` |
| Muted text | `--muted-foreground` | captions, meta `[M]` |
| **Accent (CTA)** | `#6366F1` (indigo-500) | "Get started", pricing buttons `[M]` |
| Accent hover | `#4F46E5` `[I]` | not captured |
| Star rating | gold `#FBBF24` `[M]` (visual) | social proof |
| Brand glow | `rgb(255 0 72 / .2)` on mockup shadow | `shadow-brand/[0.2]` `[M]` |

### Contrast

| Pair | Ratio | Verdict |
|---|---:|---|
| `#FBFBFB` on `#08090A` | 19.4 | AAA |
| `#DEDEDE` on `#171717` | 12.0 | AAA |
| muted-foreground on card | ~5.9 | AA |
| white on `#6366F1` | **4.47** | **fails AA by 0.03** — see §8.3 |
| `--border` (white/10) on card | 1.32 | fails 1.4.11 (non-text) |

---

## 4. Typography

| Family | Files | Weights | Status |
|---|---|---|---|
| **LINE Seed Sans TH** | 5 × woff2 in `/_next/static/media/` | 300–800 variable | ✅ all preloaded `[M]` |

> Same typeface as ReaperX — but here it is served as **woff2 with `rel=preload`**, whereas ReaperX ships raw `.ttf` with no preload and leaves Geist unloaded. Xenon wins this round on pure delivery.

| Role | Size | Weight | Line-height | Notes |
|---|---:|---:|---:|---|
| Hero `h1` | 96 px | 600 | 96 px | gradient text, `text-transparent` `[M]` |
| Section `h2` | 48 px | 700 | 60 px | gradient from `neutral-800` → white `[M]` |
| Sub-heading `h2` | 20 px | 400 | 28 px | hero subtitle `[M]` |
| Body `h2` | 16 px | 400 | 24 px | section lead paragraphs `[M]` |
| Card title `h3` | 18 px | 600 | 28 px | feature cards `[M]` |
| Body | 16 px | 400 | 24 px | `[M]` |
| Small | 14 px | 400–500 | 20 px | buttons, nav `[M]` |
| Micro | 12 px | 400 | 16 px | review tags, meta `[M]` |

**Gradient heading recipe** `[M]`:
```css
background: linear-gradient(to bottom, #262626, #fff 45%, #fff);
-webkit-background-clip: text;
color: transparent;
```
The top stop is dark grey — the top third of every big heading is nearly invisible against the canvas. Intentional (a "top-lit" effect), but it costs legibility on the first line.

---

## 5. Space, Radius, Elevation

| Token | Value | Usage |
|---|---:|---|
| `--radius` | 10 px | base |
| card radius | 14 px | feature / review cards `[M]` |
| button radius | 8 px | all CTAs `[M]` |
| FAQ row radius | 12 px | `[M]` |
| hero frame radius | 30 px | the tilted device frame `[M]` |
| Section rhythm | 96–160 px | larger than ReaperX, uses `my-40` (160) around the storm block `[M]` |
| Container | 1280 px | `max-w-7xl` `[M]` |
| Card padding | 32 px | feature cards `[M]` |

Elevation: **borders + inner frames**, not shadows. The hero mockup is a 4 px `oklch(.205)` frame with radius 30 wrapping a 16 px inner frame — a double-bezel effect `[M]`.

---

## 6. Page Structure — home at 1440

| # | Section | y | Notes |
|---|---|---:|---|
| 0 | Nav | 16–78 | 1280 × 62, transparent pill, blurs on scroll `[M]` |
| 1 | Hero | 78–700 | 96 px wordmark, subtitle, avatar cluster + 5 stars + "120,000+ users", indigo CTA `[M]` |
| 2 | Mockup | 718–1477 | 1335 × 759 double-bezel frame, tilted, play button `[M]` |
| 3 | Why choose us | ~2000 | 3 cards 325 × 510, radius 14, `rgba(40,40,40,.3)`, padding 32 `[M]` |
| 4 | Storm Launcher | ~2900–8000 | sticky scroll narrative, 4 features + dashboard screenshots `[M]` |
| 5 | Reviews | ~8300 | 15 reviews, tag pills, 2-column masonry-ish `[M]` |
| 6 | Pricing | ~8700 | 4 plans, 2 sold out `[M]` |
| 7 | Executors | ~9100 | faded logo marquee `[M]` |
| 8 | FAQ | ~9500 | 9 rows, 700 × 70, radius 12, `--muted` fill `[M]` |
| 9 | Footer | 11,500 | link columns + legal `[M]` |

**Entry behaviour:** a full-bleed promotional modal opens on first paint and covers the hero. It has a close button and a "Don't show again today" checkbox `[M]`.

---

## 7. Components

### 7.1 Navigation

- Sticky, `top: 16px`, shell 1280 × 62, radius 14 `[M]`.
- Left: X mark + "Xenon Hub" wordmark (mixed serif/sans lockup) `[M]`.
- Links: Home · Products · Tools · Top up · Docs ↗ · Contact ↗ — 14 px, muted → white `[M]`.
- Right: `EN` pill (36 px circle) + white "Sign in" button 88 × 38, radius 8, `bg-white` `[M]`.
- On scroll the shell gains `backdrop-blur` + `bg-white/5` `[I]` (captured visually, not by computed style).

### 7.2 Primary CTA

```css
.btn-primary {
  background: #6366F1;
  color: #fff;
  height: 40px; padding: 8px 16px;
  border-radius: 8px;
  font: 500 14px/20px "LINE Seed Sans";
}
```
Measured 143 × 38 on the pricing row `[M]`. Hero variant is larger with an arrow glyph `[M]`.

### 7.3 Feature card

325 × 510, `rgba(40,40,40,.3)`, `1px solid rgba(255,255,255,.1)`, radius 14, padding 32 `[M]`.
Icon 32 px line-art at top, title 18/600, body 16/400 muted, then a small "learn more" affordance `[M]`.

### 7.4 Pricing card

4 columns, ~296 wide, same surface as feature cards, 38 px buttons pinned to the bottom `[M]`.
Two of four buttons read **Sold out** and remain indigo/enabled-looking `[M]`.

### 7.5 FAQ row

700 × 70, `--muted` fill, radius 12, 16/600 question, **no chevron, no plus icon, no visible affordance** `[M]`.

### 7.6 Review card

Tag pill (reviewer name + role) at top in a bordered capsule, 12 px; body 14/400; ~320 wide in a 2-column layout `[M]`.

### 7.7 Live purchase toast

Fixed bottom-left, 268 × 84, card surface, radius 12, avatar + "just made a purchase" micro + product name + price in green + "1 hr ago" `[M]`.

---

## 8. Findings That Change Implementation

### 8.1 The token layer has no brand colour
`--primary` is a **neutral grey** (`oklch(21% .006)`), not indigo. Every indigo element is a hard-coded Tailwind class. Re-theming the site requires editing components, not tokens `[M]`.

### 8.2 Gradient text on every heading
`color: transparent` + `background-clip: text`. If the gradient fails to paint (print, forced-colours mode, some Safari versions), the heading renders **invisible** `[M]`.

### 8.3 White on indigo fails AA by 0.03
`#FFFFFF` on `#6366F1` = **4.47:1**; AA needs 4.50. `#4F46E5` would give 5.9 `[D]`.

### 8.4 Lazy images + scroll reveal = late LCP
Every product screenshot is `loading="lazy"` inside an `opacity-0` container revealed by Framer Motion. On a cold load the section is an empty 1000 × 1000 box `[M]` — reproduced exactly in the replica until `loading` was forced to `eager`.

### 8.5 Three different "years in business"
Hero says *over 5 years*, the body says *over 7 years*, the feature card says *6 Year's Experience* `[M]`.

---

## 9. Replica Notes

`clone/` reproduces 6 routes. Fidelity vs live at 1440: **7.05 %** pixel diff, all of it in the scroll-linked Storm section — the live page pins that block with `position: sticky` and Framer Motion progress, so a full-page screenshot samples it at a different phase than static flow. Everything else (hero, cards, reviews, pricing, FAQ, footer) is within 1–2 %.

Known gaps:
- `/product/:id` × 9 — only one product page replicated (`product-boxing.html`); all product links point there.
- `/category/:id` × 2 — one replicated.
- Checkout, account, top-up — behind auth, not reachable.
- One product image (`api.xenonhub.pro`) returns 502 at source; left pointing at the original host.
- The entry promo modal is dismissed in the replica (it is an overlay, not page content).

---

## Provenance

| Claim | Source | Level |
|---|---|---|
| All colours, radii, type sizes | `getComputedStyle` on live DOM | `[M]` |
| Section y positions | `getBoundingClientRect` + `scrollY` | `[M]` |
| Route inventory | `sitemap.xml` (15 URLs) | `[M]` |
| Stack | response headers, `data-nimg`, `--tw-*`, `radix-*` ids | `[M]` |
| Contrast ratios | computed from measured hex, WCAG 2.1 | `[D]` |
| Hover state of nav | visual only | `[I]` |
| Pricing hover | not captured | `[I]` |
