# Xenon UI — Design System

A runnable style guide for the Xenon Hub design language: near-black canvas,
one indigo accent, bezel-based elevation, LINE Seed Sans.

**Open:** `http://127.0.0.1:8902/index.html` (served from WSL on port 8902)

## What is in here

| File | Purpose |
|---|---|
| `index.html` | 17-section style guide — principles, tokens, components, patterns |
| `css/tokens.css` | Every value. **Edit here only.** |
| `css/uikit.css` | Components, built exclusively from tokens |
| `js/uikit.js` | Nav fade, accordion, chips, tabs — gatekeeper PASS |
| `tokens.json` | Machine-readable tokens (W3C format) for Figma / build pipelines |
| `assets/` | LINE Seed Sans woff2 ×5, dashboard screenshots, avatars |

## Where the values came from

Everything is measured from `xenonhub.pro` via `getComputedStyle`, not eyeballed.
Three values deviate from the source **on purpose**, because the source fails a
measurable check:

| Token | Source | Here | Why |
|---|---|---|---|
| `--brand` / `--brand-ink` | `#6366F1` used for every button | split into brand `#6366F1` + ink `#5B5EF0` | white on `#6366F1` = 4.47, AA needs 4.50 |
| `--text-4` | `#71717A` | `#8A8A93` | 3.71:1 on card; new value is 5.24:1 |
| heading gradient start | `#262626` | `#8A8A8A` | the top third of every heading was invisible |

Everything else — radii, spacing, type scale, motion, bezel geometry, the 62 px
nav, the 700 px FAQ row — is the source's own value.

## How to use it in a project

```html
<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/uikit.css">
```

```html
<button class="btn btn--primary">Get started</button>
<div class="bezel">
  <div class="bezel__inner">
    <div class="bezel__screen"><img src="…" alt=""></div>
  </div>
</div>
```

Never hard-code a colour, radius or duration in a component. If a value is
missing, add a token first.

## Signature components

- **`.bezel`** — 4 px frame → 16 px inner frame → 10 px screen. The thing that
  makes screenshots look like hardware.
- **`.btn--primary`** — indigo fill that actually passes AA.
- **`.accordion`** — 70 px rows with a chevron (the source has none).
- **`.avatars` + `.stars`** — the hero social-proof cluster.
- **`.toast`** — the live purchase notification.

## Notes

- Dark only. No theme switch.
- `prefers-reduced-motion` collapses every duration token in one media query.
- Line Seed Sans ships as woff2; weights 100/400/700/800/900. The source asks
  for 600 in headings, which the browser rounds up to 700 — this system binds
  600 to the 700 file so the result is deterministic.
