# Project context

**Read this first.** Everything needed to make a correct change without re-deriving it.

---

## 1. What this is

A B2B marketing site for **AI Robotics**, which sells autonomous commercial cleaning
robots. The buyer is a facility manager, EVS manager, COO or procurement lead — not a
consumer. The site's single job is to **produce qualified quote requests**.

Domain not yet registered. Site name is "AI Robotics" throughout.

### The fleet — 8 machines

| Model | Kind | Signature fact | Origin |
|---|---|---|---|
| **L3** | Compact scrubber | 700 mm passage; voice control; 96-beam LiDAR | Cenobots |
| **L4** | Edge-cleaning scrubber | Fits a standard doorway; scrubs to <3 cm of wall | Cenobots |
| **L50** | High-capacity scrubber | 55 L tank; 40–60,000 ft² per charge | Cenobots |
| **SP50** | AI spot cleaner | Patrols for scattered mess; 18 L dust bag | Cenobots |
| **S5** | Industrial sweeper | Dry debris; TeamClean fleet mode | Cenobots |
| **V3** | Vacuum sweeper | Sweeps + vacuums hard floors and carpet; H13 HEPA | Cenobots |
| **APX20** | Autonomous pallet truck | 2,000 kg; switches to manual by its handle | AiTEN (APx20) |
| **AR15** | Autonomous reach truck | 1,500 kg; 450 mm reach into racking | AiTEN |

The **C5** (Agibot) stays in `lib/robots.ts` with `hidden: true` — not currently sold.

The APX20 and AR15 (added 2026-11-20) are pallet-handling machines, not cleaners: their own
catalogue group (`pallet`, "Move pallets"), renders only (no site photography), and they are left
out of the `/robots` comparison table, whose rows are about cleaning. Source figures and the two
values still to confirm are in `../resources/plan/airobotics-apx20-ar15-source-notes.md`.

All machines are branded and sold **as AI Robotics**. Manufacturer names belong in these
docs, not in customer-facing copy.

---

## 2. Stack

| | |
|---|---|
| Framework | **Next.js 16.3.1**, App Router, Turbopack |
| React | 19.2.8 |
| Styling | **Tailwind CSS v4** — CSS-first config, no `tailwind.config.js` |
| Language | TypeScript 5 (strict) |
| Animation | **motion v13** — import from `motion/react` (framer-motion's successor) |
| Images | `next/image` + `sharp` 0.35.3 available for asset generation |
| Node | v24 |

### Next 16 specifics that differ from older training data

- Route params are **async**: `async function Page({ params }: PageProps<"/robots/[slug]">)`
  then `const { slug } = await params`. Same for `searchParams`.
- `PageProps<"/route">` and `LayoutProps<"/">` are **globally available generated types** —
  don't hand-write prop interfaces for pages.
- Tailwind v4 config lives in `app/globals.css` under `@theme { … }`.
- Icons use file conventions: `app/icon.png`, `app/apple-icon.png` — Next emits the
  `<link>` tags automatically. Don't add them to `metadata` manually.
- `<html>` needs `data-scroll-behavior="smooth"` when CSS sets `scroll-behavior: smooth`,
  or Next logs a warning.

> **Per `AGENTS.md`: read `node_modules/next/dist/docs/` before writing framework code.**
> This version has breaking changes vs. most training data.

---

## 3. Design system

Full token definitions: **`app/globals.css`** (`@theme` block). Summary:

### The catalogue design (2026-11-20)

The site is a **product catalogue**, not a brochure: the owner's design is
`design-exploration/ai-robotics-catalogue-preview.html` (one folder up, outside
this repo). Its styles are ported in **`app/catalogue.css`** (`c-` classes,
`.btn`), on the tokens in `app/globals.css`. Dark only (`color-scheme: dark`).

### Palette — slate panels, one orange accent

| Token | Value | Role |
|---|---|---|
| `mast` | `#171A20` | utility strip, masthead, footer |
| `base` | `#191C22` | page ground |
| `surface` | `#242932` | panels and cards |
| `raise` | `#343C4B` | navigation bar, hover on a panel |
| `slate` / `studio` | `#414A5C` / `#586478` | image wells and the light behind a robot |
| `line` / `control` | `#46505F` / `#6A7688` | dividers / borders of things you press or type in |
| `amber` / `amber-hot` | `#F89925` / `#FFAF51` | **the accent**: actions, the current choice |
| `selected` | `#392F25` | ground of the chosen filter |
| `ink` | `#171A20` | text on orange |
| `fog` / `snow` | `#B7BFCC` / `#F4F6F9` | secondary / primary text |
| `danger` | `#E5484D` | **errors only** |

The token names are the old ones with new values, so every page changed at
once. `paper`, `cloud` and the `amber-deep` / `amber-ink` pair are left from
the light sections the site no longer has. One corner: 5px (`rounded-sm`).
One width: `max-w-6xl` is 1340px of content, the same column as `.c-wrap`.

### Typography

| Role | Face | Notes |
|---|---|---|
| Display | **IBM Plex Sans** 700 | `.display` / `.c-h2`: sentence case, tracking −0.035em, `text-wrap: balance` |
| Body | **IBM Plex Sans** | Tailwind's text and leading utilities |
| Data | **IBM Plex Mono** | figures only: spec values, stat readouts, the comparison table's cells |
| Labels | **IBM Plex Sans** 600 | `.stencil`, `.tag`, `.c-eyebrow`: 12–13px, sentence case. No capitals, no label above a heading |
| Thai | **IBM Plex Sans Thai** | behind every Latin face; Plex has no Thai glyphs |

Numbers are always mono + `tabular-nums` — specs should read like instrument readouts.
Icons are drawn in `components/icons.tsx` (16px grid, 1.75 stroke), not typed as characters.

**Thai rules (globals.css, `:root[lang="th"]`):** no letter-spacing anywhere
(`.display`, `.stencil`, `.tag`, `.caps`), no case transforms, a 12px floor for
`.tag`, and more leading set through Tailwind's own theme variables
(`--text-sm--line-height: 1.65`, `--leading-relaxed: 1.75`, …), so every
utility picks it up. Display leading runs 1.35 at 60px to 1.6 at 14px. Never
hand-write `tracking-[…]` or `text-[0.6rem]`-style sizes: use `.tag` / `.caps`.

Small amber text on the light paper sections uses `amber-ink` (#A05500, 5.3:1);
`amber-deep` stays for fills and rules only.

### Header and footer

`components/site-header.tsx`: a utility strip (strap line, language switch),
the masthead (logo, catalogue search, quote button) and the navigation bar
(the orange **Browse robots** block, then Compare → `/robots`, In action →
`/reference`, Talk to sales → `/contact`). Nothing is sticky and there is no
phone menu: below 700px the search drops to its own row and the links wrap.
The current page gets `aria-current` and an orange bar under its link.

The search box and the home page's list share state through
`components/catalogue/context.tsx` (the provider is in the layout): typing
on the home page filters as you type; on any other page, Search takes you to
the list with the words kept.

### Motion

Rules: respond on press, nothing animates on constantly repeated actions,
transform/opacity only, **every animation must survive being switched off.**

- **Press feedback:** `.press` (buttons, tabs: 0.97), `.press-card` (0.985),
  `.press-text` (dims). 60ms in, 160ms out. Add one to anything pressable.
- **Reveals:** `components/reveal.tsx`. Nothing is hidden in the server HTML;
  only blocks still below the fold after load wait, then rise 8px in 300ms
  when they come up from below. A block that lands mid-screen (nav jump,
  fling) is simply shown. Never wrap above-the-fold content in it.
- **Loops** (scan beam, point cloud, underglows) are CSS keyframes and pause
  off screen via `components/offscreen-pause.tsx`.
- Strong ease-out token: `--ease-strong`. Springs (Motion) only in the phone
  menu, no bounce unless a flick carried momentum.
- Reduced motion is handled in CSS, never by branching the render on
  `useReducedMotion()` (that caused a hydration error on the home page).

---

## 4. Content architecture

Robot content is **fully data-driven**. Adding or editing a machine means editing data,
not pages.

```
lib/robots.ts         → Robot[] : specs, features, copy, spec groups, cross-sell
lib/robot-images.ts   → which photo renders where, per robot slug
        ↓
app/robots/[slug]/page.tsx   → one template renders all 5 product pages
app/robots/page.tsx          → lineup + comparison table
app/page.tsx                 → homepage (hero, spotlight, lineup, proof, testimonials)
```

### `lib/robots.ts` — the `Robot` shape

- `category` (`scrub` / `sweep` / `vacuum`), `fit`, `summary`, `searchTerms`:
  the catalogue card and its filters. `lib/catalogue.ts` turns a robot into
  a card; `components/product-card.tsx` draws it on every page.

- `heroStats` — 4 figures for the instrument-panel band under the hero.
- `features[]` — each has `eyebrow`, `title`, `body`, optional `bullets`, optional
  `imageKey`. **Features *with* an `imageKey` render in the light "paper" sections with
  alternating image/text; features *without* render as dark statement columns.** That
  split is automatic — it's how you control a page's rhythm.
- `specGroups[]` — the full spec table; `metric` required, `imperial` optional
  (unit toggle falls back to `metric` when there's no imperial variant).
- `compare[]` — sibling slugs for the cross-sell block.

### `lib/robot-images.ts` — the `RobotImages` shape

| Field | Purpose |
|---|---|
| `hero` | wide banner behind the product hero |
| `heroClass` | crop bias override (e.g. L50 needs `object-[65%_30%]`) |
| `heroForeground` | transparent cutout composited on the hero — for robots with no wide banner (C5, S5) |
| `heroForegroundClass` | position/size override for that cutout |
| `product` | transparent cutout (3/4 view) |
| `front` | front-facing cutout trimmed to the machine (`public/robots/fleet/`): the catalogue cards, drawn at one height |
| `features{}` | keyed to `feature.imageKey` in `robots.ts` |
| `scenes[]` | in-situ gallery replacing the plain environment chips (only L50 has these) |

Everything is optional. Missing photos degrade gracefully — cards show a
"Photography in progress" placeholder, environment chips fall back to text.

**Portrait feature images are detected automatically** from intrinsic dimensions
(`isPortrait()` in the `[slug]` page) and rendered centred at a capped height, so tall
cutouts don't tower over the column. No config needed.

### The comparison table

`app/robots/page.tsx` holds `compareRows` — a hand-maintained array keyed by robot slug.
**Adding a robot to `lib/robots.ts` does not update this table.** You must add the new
slug to every row, or its column renders blank.

---

## 5. Page inventory

| Route | Notes |
|---|---|
| `/` | The catalogue: cleaning-job list, hero, two shortcuts, filterable cards, two-robot comparison, customer videos in a dialog, quote panel |
| `/robots` | Lineup grid + 5-column comparison table |
| `/robots/[slug]` | Static-generated for all 6 machines from one template |
| `/contact` | Quote form. Accepts `?robot=<slug>` to pre-select a machine |
| `not-found` | 404 |

### Adding a robot

1. `lib/robots.ts`: the entry, with `category`, `fit`, `summary`, `searchTerms`.
2. `lib/robot-images.ts`: its photos, and a `front` cut-out trimmed to the
   machine (`scripts/build-fleet-cutout.mjs`) so it matches the other cards.
3. `docs/translation/website-copy-*.txt`: every `ROBOT.<slug>.*` string, then
   `node scripts/build-dictionaries.mjs` (it names any key still missing).
4. `app/[lang]/robots/page.tsx`: the slug in every `compareRows` row.
5. A new cleaning job also needs `robotCategories`, `categoryLabels()` and a
   `CATALOGUE.cat_*` string.

The counts ("06", "Browse all six robots") and the filters follow the data.

`robot-spotlight.tsx`, `hero-fleet.tsx`, `faq.tsx` and `offscreen-pause.tsx`
are the old home page's sections. Nothing imports them now; they are kept
until the owner decides whether any of those sections comes back.

### The quote form — `app/contact/`

`actions.ts` is a server action: honeypot field, server-side validation, appends to
`data/leads.jsonl` (gitignored). **Leads currently go nowhere but that file** — wiring a
real destination (email/CRM) is an open task.

Required fields: name, email, phone. Optional: company, address, interested robot,
facility size, message.

---

## 5b. Languages

The site is bilingual: English at `/en`, Thai at `/th`. Every page lives
under `app/[lang]/`; nothing is served from the bare root.

| Piece | Where |
|---|---|
| Locale list, default, unit system, `localePath()` | `lib/i18n/config.ts` |
| Dictionary loading (Thai layered over English) | `lib/i18n/dictionary.ts` |
| Robot data translation overlay | `lib/i18n/localize-robots.ts` |
| Customer reference overlay | `lib/i18n/localize-references.ts` |
| Locale redirect / language negotiation | `proxy.ts` |
| Translator hand-off + workflow | `docs/translation/` |

**Middleware is called Proxy in Next 16.** `proxy.ts` at the repo root reads
a `locale` cookie set by the switcher, falls back to `Accept-Language`, then
to English, and redirects any unprefixed path.

**Thai copy is metric; English is imperial.** Not just prose — headline stats
are swapped and the spec-table unit toggle is hidden on Thai. See
`docs/translation/README.md`.

**Thai needs its own font.** IBM Plex carries no Thai glyphs, so IBM Plex
Sans Thai is loaded and sits behind it in every stack. `globals.css` also
relaxes the type for Thai (no case, no tracking, more leading) because Thai
has no letter case and its tone marks clip at tight line-height; see the Thai
rules under Typography.

## 6. Environment gotchas

These have each cost time at least once.

1. **The dev server port moves between sessions.** The user keeps their own `next dev`
   running (3001 one day, 3000 the next). Next refuses a second instance for the same
   directory. **Find the live port from the "Another next dev server is already running"
   error before smoke-testing — never assume, never start a competing server.**

2. **Python is not installed** (Windows Store stub only). The `ui-ux-pro-max` skill's
   `scripts/*.py` cannot run — read its CSVs in `data/` directly instead.

3. **`public/robots/C5/` is capitalized.** A dev-server file lock blocked renaming it.
   Import paths must match that case exactly or Linux deploys (Vercel) will 404 the
   images. Every other robot folder is lowercase.

4. **sharp applies `.extend()` *after* `.resize()`**, regardless of chain order. To pad
   then resize, do it in two passes via `.toBuffer()`. Chaining them in one pipeline
   silently produces wrong dimensions.

5. **Git reports `LF will be replaced by CRLF`** on every file. Cosmetic; a
   `.gitattributes` with `* text=auto eol=lf` would silence it. Not yet added.

6. **The dev server can keep a stale 404 for a path it saw before a new route
   existed.** After adding `app/[lang]/[...rest]`, `/th/no-such-page` (requested
   earlier) still came back bare in dev while every new path and the production
   build were correct. Check routing changes on `next build` + `next start`.

7. **Headless touch emulation doesn't show `:active`** (neither raw CDP touches
   nor synthesized taps), and synthesized scroll gestures don't scroll at all.
   Drive swipes with `Input.dispatchTouchEvent`; check press states with a mouse.

---

## 7. Brand assets

`public/brand/` holds four originals from the client (AI Robotics wordmark, 2026-08-26),
all on a generous transparent canvas — the wordmark's ink is 71% of its canvas height,
the symbol's 52%. Left exactly as delivered:

| File | What |
|---|---|
| `AI-ROBOTICS.png` | 8750×1789 horizontal lockup, **pure white** — the only one that works on the graphite ground |
| `AI-ROBOTICS-01.png` | 8750×1789 horizontal lockup, amber mark + navy wordmark — light backgrounds |
| `AI-ROBOTICS-02.png` | 5000² stacked lockup, amber + navy — light backgrounds |
| `AI-ROBOTICS_Symbol.png` | 5000² the A mark alone, no wordmark |

Derivatives, regenerated by `node scripts/build-brand-assets.mjs`:

- `wordmark-white.png` (1400×234) — trimmed to the ink so `h-7` means seven units of logo. **Used in the header and footer.**
- `app/icon.png` (512²) — the symbol on opaque white; navy vanishes on a dark browser tab
- `app/apple-icon.png` (180²) — same, opaque because iOS composites alpha unpredictably

The two light-background lockups are unused: the site has no logo on a light section yet.

---

## 8. Open questions

| Question | Blocks |
|---|---|
| Target territory / market? | Default units (metric vs imperial), currency, phone format |
| Where should leads go — inbox, CRM, database? | Contact form is writing to a local file |
| Permission to use the named customer testimonials? | They are the manufacturer's customers, not AI Robotics's |
| C5 physical dimensions, speed, passage width? | Those spec rows show `—`; Agibot doesn't publish them |
| Domain registration | Deployment, metadata `metadataBase`, sitemap |

### Known wart

`public/robots/l50/l50-console.jpg` shows **CenoBots branding on the robot's touchscreen
UI**. The machine's shell is AI Robotics-branded but the software isn't. Flagged to the
user; awaiting a replacement photo.
