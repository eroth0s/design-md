![DESIGN.MD by eroth0s — Visual DNA Kit](./assets/banner.jpg)

# Design.md — Visual DNA Vault & AI Design Architect Kit

> **ใช้ Design จาก `DESIGN.md` แบบ 100% — เอาแค่งานออกแบบ UI, ฟอนต์, ธีม, และความพิถีพิถันระดับคนออกแบบระบบตัวจริง โดยไม่เปลี่ยนโครงสร้าง/เนื้อหาของโปรเจกต์คุณให้กลายเป็นเว็บต้นแบบในเอกสาร**

คลังนี้รวบรวม **Design System Specifications (`DESIGN.md`)**, `tokens.json`, `uikit/` (CSS tokens + Webfonts + Component CSS), และ **Hook / Rule / Script** สำหรับบังคับให้ AI Agents (Claude Code, Antigravity, Cursor, Codex, ฯลฯ) และนักพัฒนาสามารถ **"สวมบทบาทผู้ออกแบบ `DESIGN.md` ตัวจริง"** มาช่วยออกแบบ UI ในโปรเจกต์เป้าหมายได้เต็ม 100%

---

## 1. ปรัชญาหลัก: Design Transfer ≠ Document Cloning

ปัญหาใหญ่เวลาส่งไฟล์ `DESIGN.md` ที่ถอดสเปกมาจากเว็บไซต์จริงให้ AI อ่าน คือ AI มักพลาดหนึ่งในสองทางเสมอ:

1. **Literal Clone Trap (เปลี่ยนแอปเราไปตามเอกสาร):** ก๊อปปี้ชื่อ route, เมนู, ข้อความภาษาไทย, หรือข้อจำกัดเฉพาะเว็บต้นทาง (เช่น `/groupbuy`, `/executor`, หรือคำสั่ง "ห้ามมี `<h1>`") มาทับโปรเจกต์ของคุณ
2. **Shallow Hex Swap (เอาแค่สี 1–2 ตัว):** ดึงแค่ hex code สีหลักมาแปะ แล้วที่เหลือใช้ Tailwind default + ฟอนต์ `Inter`/`Roboto` + `rounded-full` + drop shadow ทั่วไป จนสูญเสียเอกลักษณ์ของระบบออกแบบทั้งหมด

ทางแก้คือบังคับให้ AI แยกเอกสาร `DESIGN.md` ออกเป็น **2 ระนาบ (Plane A / Plane B)** ก่อนเขียนโค้ดบรรทัดแรก:

| ระนาบ | สิ่งที่อยู่ใน `DESIGN.md` | คำสั่งปฏิบัติ |
|---|---|---|
| **Plane A — Visual DNA** | ชุดสีและ Surface tokens, Theme mode (Dark-only / Dual-theme), Font families + Weights + `@font-face`, Type scale, Radius tiers, Border vs Shadow discipline, Spacing rhythm, Signature micro-patterns (เช่น cutout badge, double-bezel, 1.5px hairline, floating glass pill), Motion, Interactive states, Visual anti-requirements | **นำมาใช้ 100%** |
| **Plane B — Reference Site Payload** | Route inventory ของเว็บต้นทาง, ข้อความ/คำผิดต้นฉบับ, ชื่อสินค้า/บริการ, โครงสร้างหน้าเฉพาะธุรกิจต้นทาง | **ทิ้ง 100%** *(คงโครงสร้างและเนื้อหาของโปรเจกต์ผู้ใช้ไว้ทั้งหมด)* |

---

## 2. สถาปัตยกรรมการทำงาน (Hook · Rule · Script)

```mermaid
flowchart LR
    Repo["Design.md Vault<br/>(DESIGN.md + tokens + fonts)"] -->|"1. node Scripts/apply-design.mjs"| Target[".design-system/&lt;pack&gt;/<br/>ในโปรเจกต์เป้าหมาย"]
    Target --> Rule["AI Rules<br/>AGENTS.md / CLAUDE.md / .cursor/rules"]
    Target --> Hook["AI Hooks<br/>SessionStart / UserPromptSubmit"]
    Rule --> Agent["AI Design Architect<br/>แยก Plane A / ทิ้ง Plane B"]
    Hook --> Agent
    Agent -->|"2. วาง Token + Font Layer ก่อน"| UI["Target App UI<br/>(ฟอนต์ ธีม สัดส่วน ตรงต้นฉบับ 100%)"]
    UI -->|"3. node design-architect-hook.mjs --audit"| Check{"ตรวจ Font/Token Drift"}
```

```text
products/design-md/
├── assets/
│   └── banner.jpg                     # README & GitHub social preview banner
├── Design.md/                         # คลัง Design Systems ที่ถอดสเปกแล้ว
│   ├── reaperx.pro/                   # DESIGN.md + tokens.json + uikit/ + pages/ + responsive/
│   ├── unwor1d/                       # DESIGN.md + tokens.json + pages/ + responsive/
│   └── xenonhub.pro/                  # DESIGN.md + uikit/ + pages/ + responsive/
└── Scripts/                           # เครื่องมือติดตั้งและบังคับวินัย AI
    ├── apply-design.mjs               # CLI ติดตั้ง Pack + Rule + Hook ลงโปรเจกต์เป้าหมาย
    ├── design-architect-hook.mjs      # Hook script (SessionStart / UserPromptSubmit) + Fidelity Audit
    └── templates/
        ├── DESIGN_ARCHITECT_RULE.md   # กติกาสำเร็จรูปสำหรับ AGENTS.md / CLAUDE.md / Cursor
        └── hook-claude-settings.json  # ตัวอย่าง config สำหรับ .claude/settings.json
```

---

## 3. คลัง Design Packs ที่มีใน Repo (`Design.md/`)

| Pack | Theme Mode | Palette หลัก | Typography หลัก | Signature Craft | Assets ที่มีในโฟลเดอร์ |
|---|---|---|---|---|---|
| [`reaperx.pro`](./Design.md/reaperx.pro/DESIGN.md) | **Dark-only** (`#0B0C14` canvas) | Crimson `#FF0048` → `#A0002D`, Border `#1C1F2B` | `Bizerlin` (Display) + `LINE Seed Sans TH` (UI/Body) | Radius แยกชั้น `8/12/16/full`, ไม่มี shadow บนการ์ด (ใช้เส้นขอบ 1px), scroll-triggered nav fill | `DESIGN.md`, `tokens.json`, `uikit/` (CSS + ฟอนต์ `.otf`/`.ttf`), `pages/` (6 routes), `responsive/` |
| [`unwor1d`](./Design.md/unwor1d/DESIGN.md) | **Dark default** + Light toggle (`#070708` / `#FFFFFF`) | Pure Red `#FF0000`, Card `#0A0A0C` | `LINE Seed Sans TH` + `Orbitron` + `ApocalypseGrunge-num` | Floating glass pill navbar + trapezoidal ticker, radial-gradient cutout badges, 1.5px top-left hairline accents | `DESIGN.md`, `tokens.json`, `pages/` (9 routes), `responsive/` |
| [`xenonhub.pro`](./Design.md/xenonhub.pro/DESIGN.md) | **Dark-only** (shadcn `oklch` model) | Charcoal `#08090A`, Indigo CTA `#6366F1` (`#5B5EF0` AA ink fix ใน `uikit/`) | `LINE Seed Sans TH` (woff2 weights 100/400/700/800/900) | Double-bezel hardware frame (`30px` → `16px` → `10px`), top-lit gradient headings, border-first elevation | `DESIGN.md`, `uikit/` (CSS + `tokens.json` + woff2 fonts + AA fixes), `pages/` (14 routes), `responsive/` |

---

## 4. Prompt ที่อัปเกรดแล้ว (`/my-prompt-hero` + `/purify-prompt`)

อัปเกรดจาก Prompt ต้นฉบับของคุณ (*"ใช้ Design จาก Design.md ไม่ใช่ว่าเปลี่ยนไปตามเอกสารนะ ผมต้องการแค่ การออกแบบ ui การใช้ font ธีมต่างๆ นะครับ โดยทำเหมือนแบบว่าเป็นคนออกแบบ Design.md มาช่วยออกแบบเลยนะครับ แบบ มาช่วยแบบ 100% เลยอะ"*)

### แบบ A — Purified Engineering Contract Prompt (แนะนำสำหรับงานจริง / Agent ทำงานอัตโนมัติ)

คัดลอกไปใช้ได้ทันที (แทน `<DESIGN_PACK>` ด้วยชื่อโฟลเดอร์ เช่น `xenonhub.pro` และ `<TARGET_APP>` ด้วยงาน/หน้าจอของคุณ):

```text
ROLE
สวมบทบาทเป็น Design System Architect ตัวจริงผู้สร้าง <DESIGN_PACK>/DESIGN.md
เข้ามาออกแบบและลงมือสร้าง UI ให้กับ <TARGET_APP> แบบ 100% ด้วยมาตรฐานงานฝีมือระดับต้นฉบับ

TARGET COORDINATES
- Design Source : Design.md/<DESIGN_PACK>/DESIGN.md (+ tokens.json, uikit/css/tokens.css, uikit/assets/fonts/, pages/*.png ถ้ามี)
- Target App    : <TARGET_APP> (คง route, feature, domain และ copy ของโปรเจกต์นี้ไว้ทั้งหมด)

PRE-CONDITIONS {P}
- {P1} แยกเนื้อหาใน DESIGN.md เป็น 2 ระนาบก่อนลงมือเขียนโค้ด:
       • Plane A (APPLY 100%): Color/surface tokens, theme mode, font families/weights, type scale,
         radius tiers, border/elevation geometry, spacing rhythm, signature micro-patterns, motion,
         interactive states (hover/focus-visible/disabled/empty), และ visual anti-requirements
       • Plane B (DISCARD 100%): Route inventory ของเว็บต้นทาง, ข้อความ/คำผิดต้นฉบับ, และ domain payload ที่ไม่เกี่ยวกับ <TARGET_APP>
- {P2} อ่านค่าที่วัดได้จริงจาก DESIGN.md / tokens.json / uikit/css/tokens.css / assets/fonts/ ก่อนกำหนดค่าเอง
- {P3} วาง Token Layer (CSS variables / Tailwind @theme) และโหลดฟอนต์ให้ครบน้ำหนักก่อนเขียน component

POST-CONDITIONS {Q}
- {Q1} โครงสร้างหน้า, routes, copy และฟีเจอร์ของ <TARGET_APP> ยังเป็นของโปรเจกต์เป้าหมาย 100% (0% literal page cloning)
- {Q2} หน้าตา UI, ฟอนต์, ชุดสี/ธีม, ขอบ, มุมโค้ง, จังหวะ spacing และ signature components สะท้อน DNA ของ <DESIGN_PACK> ครบถ้วนเสมือนผู้ออกแบบเดิมมาทำเอง
- {Q3} รองรับ states ครบ (hover, focus-visible, disabled, empty) และ responsive ระหว่าง mobile (~390px) กับ desktop (~1440px)

INVARIANT ASSERTIONS [I]
- [I1] ห้ามคัดลอก route, ข้อความตัวอย่าง หรือ business logic จากเว็บใน DESIGN.md มาแทนที่ <TARGET_APP>
- [I2] ห้ามถอยกลับไปใช้ฟอนต์ default (เช่น Inter, Roboto, Arial) หรือสี/เงา/มุมโค้งที่ขัดกับข้อห้ามใน DESIGN.md
- [I3] ห้ามทำแค่เปลี่ยนสี hex 1-2 จุดโดยทิ้ง surface layering, border geometry, type hierarchy และ signature craft
- [I4] หาก uikit/README.md ระบุค่าที่แก้ปัญหา WCAG AA แล้ว (เช่น --brand-ink ใน xenonhub.pro) ให้ยึด token ที่แก้แล้วเป็นค่าใช้งานจริง
```

### แบบ B — Compact Drop-in Prompt (สำหรับพิมพ์สั้น ๆ ในแชท)

```text
ใช้ Visual Design System จาก Design.md/<DESIGN_PACK>/DESIGN.md (รวม tokens.json / uikit ถ้ามี)
มาออกแบบ UI, Font, ธีม, Spacing, Border/Radius และ Signature Craft ให้ <TARGET_APP> แบบ 100%
โดยสวมบทเป็นคนออกแบบระบบนี้มาทำให้เอง — ไม่ต้องเปลี่ยนเนื้อหา, route หรือโครงสร้างแอปตามเอกสารต้นทาง
เอาเฉพาะ "DNA งานออกแบบ" (Plane A) มาประกอบเข้ากับโปรเจกต์นี้ และห้ามหลุดไปใช้ฟอนต์/สไตล์ default นอกระบบ
```

---

## 5. สำหรับ AI Agents: Execution Protocol (อ่านแล้วทำตามได้ทันที)

หากคุณคือ AI Agent ที่ถูกเรียกให้เข้ามาอ่านไฟล์ `README.md` นี้หรือโฟลเดอร์ `Design.md/` ให้ปฏิบัติตามลำดับนี้:

1. **Confirm Pack:** ตรวจสอบว่าผู้ใช้เลือก pack ไหน (`reaperx.pro`, `unwor1d`, `xenonhub.pro` หรือ `.design-system/<pack>/`)
2. **Inventory Assets:** อ่าน `<pack>/DESIGN.md` และเช็กไฟล์เสริมที่มีจริง (`tokens.json`, `uikit/css/tokens.css`, `uikit/css/uikit.css`, `uikit/assets/fonts/`, `pages/*/*.png`)
3. **Execute Plane A / Plane B Split:**
   - **Extract (Plane A):** Token colors, theme rule (dark-only vs light/dark), font stack & weights, radius rules, border-vs-shadow rule, spacing rhythm, signature motifs, interactive states, visual anti-requirements
   - **Ignore (Plane B):** Source site routes, scraped Thai/English copy, product catalog, and non-visual page quirks that contradict the user's app
4. **Build Token & Font Foundation First:** ประกาศ CSS variables / theme tokens และ font-face/preload ให้ครบก่อนสร้าง UI component
5. **Audit Before Finishing:** ถ้าอยู่ในโปรเจกต์ที่ติดตั้ง `.design-system/` ไว้ ให้รัน `node .claude/hooks/design-architect-hook.mjs --audit` (หรือสคริปต์ใน `Scripts/`) เพื่อตรวจว่าไม่มีฟอนต์ fallback หรือค่าที่หลุดสเปก

---

## 6. คู่มือติดตั้ง Hook / Rule / Script ลงในโปรเจกต์ของคุณ

### วิธีที่ 1: ใช้ Script ติดตั้งอัตโนมัติ (`Scripts/apply-design.mjs`)

ดูรายการ pack ทั้งหมดในคลัง:

```bash
node Scripts/apply-design.mjs --list
```

ติดตั้ง pack ที่ต้องการ + Rule + Hook ลงในโปรเจกต์ของคุณ (เช่น `../my-app`):

```bash
# ติดตั้งทั้งหมด (AGENTS.md + CLAUDE.md + Claude Hooks + Cursor Rule + .design-system/)
node Scripts/apply-design.mjs --design xenonhub.pro --target ../my-app --ide all

# หรือเลือกเฉพาะตัว: --ide agents | claude | cursor | none
node Scripts/apply-design.mjs --design reaperx.pro --target ../my-app --ide claude

# เพิ่ม --include-shots หากต้องการคัดลอกภาพอ้างอิง pages/ และ responsive/ ไปด้วย
node Scripts/apply-design.mjs --design unwor1d --target ../my-app --ide all --include-shots
```

ผลลัพธ์ที่ได้ในโปรเจกต์เป้าหมาย:
- `.design-system/<pack>/` — เก็บ `DESIGN.md`, `tokens.json`, `uikit/` และฟอนต์พร้อมใช้
- `.design-system/DESIGN_ARCHITECT_RULE.md` — สัญญาการออกแบบสำหรับ AI
- `AGENTS.md` / `CLAUDE.md` — เพิ่มบล็อก `<!-- DESIGN-ARCHITECT:START -->` ให้อัตโนมัติ (ไม่ทับข้อความเดิมของคุณ)
- `.cursor/rules/design-architect.mdc` — Rule สำหรับ Cursor
- `.claude/hooks/design-architect-hook.mjs` + `.claude/settings.json` — Hook ที่ทำงานอัตโนมัติใน `SessionStart` และ `UserPromptSubmit`

### วิธีที่ 2: ใช้งาน Hook & Fidelity Auditor (`Scripts/design-architect-hook.mjs`)

- **โหมด Hook (`SessionStart` / `UserPromptSubmit`):**
  - `--brief` จะพิมพ์สรุป pack ที่ติดตั้งอยู่ใน `.design-system/` พร้อมสัญญา Plane A / Plane B เข้าบริบทของ AI ทุกครั้งที่เริ่ม session
  - `--match-prompt` จะตรวจ stdin JSON ของ prompt หากพบคำที่เกี่ยวกับ UI/Design/Font/Theme จะฉีดสัญญาเตือนให้อัตโนมัติ (ถ้าเป็นงาน backend/ทั่วไปจะไม่รบกวนบริบท)
- **โหมดตรวจคุณภาพ (`--audit`):**

```bash
node Scripts/design-architect-hook.mjs --audit src
```

ตรวจสอบไฟล์ `.css`, `.scss`, `.tsx`, `.jsx`, `.html`, `.vue`, `.svelte` ว่าเผลอหลุดใช้ฟอนต์ต้องห้าม (เช่น `Inter` / `Roboto` ใน pack ที่สั่งห้ามไว้) หรือไม่

### วิธีที่ 3: ติดตั้งแบบ Manual (Copy-Paste ไม่ใช้ Script)

1. คัดลอกโฟลเดอร์ `Design.md/<pack>/` ที่ต้องการไปวางในโปรเจกต์ (เช่น `.design-system/<pack>/`)
2. คัดลอกเนื้อหาใน [`Scripts/templates/DESIGN_ARCHITECT_RULE.md`](./Scripts/templates/DESIGN_ARCHITECT_RULE.md) ไปวางใน `AGENTS.md`, `CLAUDE.md` หรือ `.cursor/rules/` แล้วแก้ `<DESIGN_PACK_DIR>` ให้ตรง path
3. (ไม่บังคับ) หากใช้ Claude Code Hooks ให้คัดลอก [`Scripts/design-architect-hook.mjs`](./Scripts/design-architect-hook.mjs) ไปไว้ที่ `.claude/hooks/design-architect-hook.mjs` และนำ config จาก [`Scripts/templates/hook-claude-settings.json`](./Scripts/templates/hook-claude-settings.json) ไปรวมใน `.claude/settings.json`
