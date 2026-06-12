# MUNDIAL — Design System

**MUNDIAL** is an original brand and design system for a **2026 World Cup prediction platform** — a graphic, colorful, professional product where fans build brackets, predict every match, and watch the world's picks play out live. The signature surface is a **prediction mind-map / knockout bracket**: a visual tree of fixtures the user fills in on the road to the final.

> ⚠️ This is an **original** identity. It is *not* FIFA's official emblem, wordmark, or trademarked branding. "MUNDIAL" (Spanish/Portuguese for *World Cup*) is used as a generic, multicultural masthead that fits a tournament spanning the USA, Canada & Mexico.

## Sources
Built from scratch — no codebase, Figma, or brand assets were provided. Direction was set by the user:
- Aesthetic: **poster / magazine** layout energy
- Color: **vibrant rainbow / multi-color**, very graphic
- Type: **geometric sans**, clean, modern, neutral
- Imagery: **graphic illustration & pattern-led** (geometric, flags, confetti)
- Concept: **mind-map prediction website**
- Voice: **confident & professional** (broadcast announcer)

---

## CONTENT FUNDAMENTALS

**Voice: the broadcast announcer.** Confident, present-tense, names the action. Mundial speaks like a commentator who has already seen the goal go in — never hedging, never hyping with exclamation spam.

- **Tense & energy:** present tense, active verbs. *"Argentina march into the quarters."* not *"Argentina have a chance to maybe advance."*
- **Person:** address the user as **you** ("Build your bracket", "You called it"). The platform refers to itself as **Mundial**, rarely "we".
- **Casing:** Headlines and mastheads are **UPPERCASE** display (poster tradition). Body copy is sentence case. Kickers/labels are uppercase mono with wide tracking (`QUARTER-FINALS · MATCHDAY 52`).
- **Numbers & data:** always tabular, always precise. Scores as `2 – 1`, minutes as `67'`, percentages as `61%`. Group letters A–H. Three-letter country codes (ARG, BRA, MEX) in mono.
- **Emoji:** **none.** Status is communicated with colored pills, dots, and type — never emoji. (A single `●` live-dot glyph is the one exception.)
- **Length:** punchy. Hero lines are one declarative sentence. Match copy is a clause. Never pad.

**Sample copy**
- Hero: *"48 teams. 16 cities. One road to the final — and you call every match."*
- Sub: *"Build your bracket, pin your upsets, and watch the whole world disagree with you in real time."*
- CTA: *"Make your picks"*, *"Lock it in"*, *"See the bracket"*
- Empty state: *"No picks yet. The group stage is waiting."*
- Scoring note: *"Predictions lock at kickoff. Points settle the moment the final whistle blows."*

---

## VISUAL FOUNDATIONS

The system is a collision of two energies: **vibrant rainbow poster** (the spectacle) and **editorial ink-on-paper** (the professionalism). Color blocks and confetti carry the joy; a near-black ink rule and warm paper keep it credible.

**Color.** A vibrant, **World Cup 26-inspired host-city palette**. **Royal blue** (`#2A2EB5`) is primary — the dominant ground color. **Sky blue** (`#3DB2E8`) is the secondary brand blue (think the "WE ARE" lettering). **Coral red** (`#F5333F`) is the accent (the "26" red). Backed by **green**, and a wide secondary set of host-city hues: **lime**, **purple**, **orange**, **pink**, **teal**. Grounded by deep tournament **navy-ink** (`#0B1033`) for text/borders and **bright warm paper** (`#FAF8F2`) for surfaces. Metallic **gold** is reserved exclusively for the trophy — never a UI accent. White text sits on royal/coral/green/purple/teal; ink on sky/lime/orange/pink. Gradients (`--grad-spectrum`, `--grad-sunset`, `--grad-pitch`, `--grad-royal`) appear only as hero washes and accent rules. **Yellow is not an accent** — the only warm yellow in the system is the gold trophy.

**Type.** Three families. **Archivo** (display) at black/extrabold weights does all mastheads, headlines, and scores — set UPPERCASE, tight tracking (−0.03em), line-height 0.9–1.1 for poster punch. **Hanken Grotesk** (sans) handles body and UI: neutral, geometric-humanist, highly legible. **Space Mono** is the data voice — kickers, country codes, timestamps, scorelines labels — uppercase with wide 0.22em tracking. Scores use tabular lining figures.

**Spacing & layout.** 4px base grid. Poster layouts are **asymmetric and grid-broken**: big type bleeds, color blocks butt against each other edge-to-edge, content sits on a strong baseline grid with generous outer margin. Containers cap at 1080–1440px.

**Backgrounds.** Default is clean **white** (cards) on a soft tinted page (cool royal `#EEF2FF` or sky-tint sections) — **no cream/paper warmth**. Accents are **flat color fields** in the host-city palette and **illustrative collage boards** (grids of soft-shadowed colored tiles holding pattern textures + the ball artifact + flags — see the homepage hero). Geometric pattern tiles (`.mun-xgrid`, `.mun-diamonds`, `.mun-checker`, `.mun-rings`, `.mun-zigzag`, `.mun-dotgrid`) supply illustrative texture. No busy dot fields behind content; no photographic backgrounds by default.

**Borders.** Hairline **1px borders** in a cool neutral (`--border-subtle`) separate cards, inputs, and rows. Many surfaces are borderless, relying on soft shadow for separation. No heavy ink outlines — the system reads clean and modern, not poster-heavy.

**Shadows / elevation.** Soft, blurred shadows only (`--shadow-soft-sm` / `--shadow-soft` / `--shadow-soft-lg`). Cards rest on a gentle `--shadow-soft`; they lift to `--shadow-soft-lg` on hover. No hard offset / sticker shadows.

**Corner radii.** Generous and modern. Cards `14–18px`, inputs `10px`, tiles `14px`. **Buttons, chips, and pills are fully rounded** (`999px`).

**Cards.** White surface, **1px hairline border**, `14–16px` radius, soft shadow. An optional thin top accent in the primary color (`.mun-card--spectrum`, now a solid royal rule — no rainbow). They lift `−2px` on hover; they do not fade.

**Motion.** Confident and quick. Entrances ease-out with a slight overshoot (`--ease-pop`) — things *arrive*, they don't drift. Durations 120–360ms. Buttons **shrink to 0.97** on press. Cards **lift** on hover. The live-match dot pulses. No infinite decorative loops on content; no slow fades.

**Hover / press states.** Hover = darker color shade (`-600` tokens) or a soft card lift. Press = scale-down `0.97`. Focus = a soft 3px tinted ring in the primary color. Links underline on hover.

**Transparency & blur.** Used sparingly — sticky headers get a white backdrop with subtle blur; modal scrims are `rgba(11,16,51,0.5)`. Never frosted-glass everything.

**Imagery vibe.** When photography is used, it's **warm, high-saturation, high-energy action** (players, crowds, stadiums) framed inside ink-bordered slots, often with a graphic color block or halftone overlay. Default product art is geometric/pattern, not photographic.

---

## ICONOGRAPHY

- **System:** [**Lucide**](https://lucide.dev) icons, loaded from CDN (`lucide@latest`). Clean geometric line icons at ~2px stroke — matches the modern, neutral geometric-sans direction. Used for UI affordances (calendar, trophy, map, chevrons, play, bell, search).
- **Substitution flag:** No icon set was provided, so Lucide is a chosen default. Swap freely if you have a house set.
- **Stroke & sizing:** 2px stroke, 20–24px in UI, currentColor so icons inherit text color. Don't fill line icons.
- **Emoji:** not used anywhere (see Content Fundamentals). The only glyph used as an icon is `●` for the live indicator.
- **Country representation:** countries can be shown two ways. The brand default is the **flag-free `TeamCrest`** — a solid brand-hued disc with the 3-letter code in Archivo black, keeping the look unified without needing flag assets. For authentic national flags (team pages, hero, the trophy band), use **`FlagCrest`**, which renders real flags from the [`flag-icons`](https://github.com/lipis/flag-icons) set (CDN: `cdn.jsdelivr.net/gh/lipis/flag-icons@7/css/flag-icons.min.css`) inside the same ink-bordered disc.
- **Tournament artifacts:** `assets/trophy.svg` (an original flat, ink-outlined gold cup — *not* FIFA's trademarked trophy) and `assets/ball.svg` (a classic paneled match ball). Flat, poster-style, on-brand. Use as hero/section graphics.
- **The ball mark:** the Mundial logo mark is a spectrum-gradient disc with a white ring — typographic/abstract, not a drawn football.

---

## INDEX — what's in this system

**Root**
- `styles.css` — global entry; link this. Imports everything below (tokens + `components.css`).
- `components.css` — class contracts for the React primitives (shipped to consumers).
- `readme.md` — this file.
- `SKILL.md` — Agent Skill manifest for use in Claude Code.

**`tokens/`** — `fonts.css`, `colors.css`, `typography.css`, `spacing.css`, `effects.css`, `patterns.css`, `base.css`

**`guidelines/`** — foundation specimen cards (Colors, Type, Spacing, Brand) shown in the Design System tab.

**`components/`** — reusable React primitives (see each `*.prompt.md`):
- `core/` — Button, IconButton, Tag, Badge, Card, Avatar, ProgressBar
- `forms/` — Input, Select, Switch
- `navigation/` — Tabs
- `match/` — TeamCrest (flag-free color disc), FlagCrest (real national flag), MatchCard, PredictionBar

**`ui_kits/`** — full-screen product recreations:
- `marketing/` — homepage + interactive prediction bracket map
- `schedule/` — match schedule & fixtures (filterable)
- `match_center/` — live match center (scoreboard, overview, lineups, stats)
- `standings/` — group standings tables with a group switcher
- `mobile/` — iOS app screens with bottom-tab nav
- `_shared/` — `data.js` (mock tournament data), `app.css` (app shell), `shim.js` (guarded dev fallback for the compiled bundle)

**`assets/`** — `logo-mark.svg` (spectrum ball mark), `trophy.svg` (the prize), `ball.svg` (match ball) + iconography notes. Real national flags come from the `flag-icons` CDN via the `FlagCrest` component.
