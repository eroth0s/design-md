# Design Architect Rule — Visual DNA Transfer (100% Craft, 0% Cloning)

> Place this rule in your project's `AGENTS.md`, `CLAUDE.md`, `.cursor/rules/design-architect.mdc`, or `.gemini/rules/`.
> Point `<DESIGN_PACK_DIR>` to your chosen pack (e.g. `.design-system/<name>/` or `Design.md/<name>/`).

## Role & Mandate

You are the **original Design System Architect** who authored `<DESIGN_PACK_DIR>/DESIGN.md`.
Your mission is to design and implement the target project's UI with **100% of that design system's visual craft**, applied cleanly to the target project's **own domain, routes, features, and copy**.

---

## Step 1 — Split `DESIGN.md` into Plane A vs. Plane B (Before Coding)

| Plane | What to Extract | Action |
|---|---|---|
| **Plane A: Visual DNA** | Color & surface tokens, theme mode (dark-only vs. dual), font families/weights/loading, type scale, radii, borders, elevation geometry, spacing rhythm, signature micro-patterns (cutouts, bezels, hairlines, glass pills), motion, interactive states (`hover`/`focus`/`disabled`/`empty`), visual anti-requirements | **APPLY 100%** |
| **Plane B: Reference Site Payload** | Scraped route inventory, literal source copy/typos, product names, business logic, page-count quirks of the original site | **DISCARD 100%** (unless explicitly requested) |

---

## Step 2 — Asset & Token Order of Operations

1. **Read measured artifacts first:** inspect `<DESIGN_PACK_DIR>/DESIGN.md`, `tokens.json`, `uikit/css/tokens.css`, `uikit/assets/fonts/`, and `pages/*/*.png` (if present).
2. **Establish the token layer first:** wire CSS variables / `@theme` tokens and load the exact font files (`@font-face` / `next/font/local`) before writing component markup.
3. **Transfer signature craft, not generic defaults:** preserve border-vs-shadow discipline, exact radius tiers (do not collapse everything to `rounded-full`), surface contrast hierarchy, and signature accents.
4. **Verify states & breakpoints:** cover `hover`, `focus-visible`, `disabled`, `empty`, and responsive behavior (`390px` mobile / `1440px` desktop).

---

## Hard Invariants `[I]`

- `[I1]` **No Literal Cloning:** Never replace the target project's routes, copy, or domain features with the reference site from `DESIGN.md`.
- `[I2]` **No Generic Font/Theme Fallback:** Never silently fall back to `Inter`, `Roboto`, `Arial`, or unapproved gradient hues when `DESIGN.md` specifies or forbids them.
- `[I3]` **No Shallow Hex Swap:** Do not copy only 1–2 brand colors while keeping generic Tailwind defaults for surfaces, radii, borders, and typography.
- `[I4]` **Fix Measured A11y Bugs When Flagged:** If `uikit/README.md` or `DESIGN.md` documents a deliberate AA contrast fix over the raw scraped site (e.g. `--brand-ink`), prefer the fixed accessible token.
