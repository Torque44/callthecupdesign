---
name: mundial-design
description: Use this skill to generate well-branded interfaces and assets for MUNDIAL, a vibrant, poster-magazine World Cup 2026 prediction platform — either for production or throwaway prototypes/mocks. Contains essential design guidelines, colors, type, fonts, assets, and UI kit components for prototyping.
user-invocable: true
---

Read the `readme.md` file within this skill, and explore the other available files.

MUNDIAL is a graphic, colorful, professional design system: a vibrant rainbow spectrum grounded in ink-black and warm paper, clean geometric-sans type (Archivo / Hanken Grotesk / Space Mono), pure-CSS pattern motifs (confetti, halftone, diagonal bars, pitch grid), a signature hard-offset poster shadow, and pill actions. The flagship surface is an interactive **prediction bracket map**. Voice is a confident broadcast announcer.

## Where things are
- `styles.css` — the global entry. Link this one file to inherit all tokens, fonts, patterns, base styles, and component CSS.
- `tokens/` — colors, typography, spacing, effects, patterns (CSS custom properties).
- `components.css` — class contracts for the React primitives.
- `components/` — React primitives (`Button`, `IconButton`, `Tag`, `Badge`, `Card`, `Avatar`, `ProgressBar`, `Input`, `Select`, `Switch`, `Tabs`, `TeamCrest`, `MatchCard`, `PredictionBar`). Each has a `.d.ts` (props) and `.prompt.md` (usage).
- `ui_kits/` — full screen recreations: `marketing`, `schedule`, `match_center`, `standings`, `mobile`. Read these for layout patterns and the bracket-map implementation.
- `guidelines/` — foundation specimen cards.
- `assets/` — brand marks (`logo-mark.svg`), iconography notes.

## How to use
- **Visual artifacts** (slides, mocks, throwaway prototypes): copy the assets/patterns you need and build static HTML files that link `styles.css`. Reuse the component CSS classes (`.mun-*`) directly, or recreate the small React primitives. Lucide icons load from the `unpkg.com/lucide` CDN.
- **Production code**: copy the tokens + component contracts and follow the rules in `readme.md` to design as an expert in this brand.
- If invoked without guidance, ask what the user wants to build, ask a few focused questions, then act as an expert designer who outputs HTML artifacts _or_ production code as needed.

## Non-negotiables
- Headlines/mastheads are UPPERCASE Archivo Black; body is Hanken Grotesk; data/labels are Space Mono uppercase with wide tracking.
- Ground every rainbow with ink + warm paper. White text on every hue except yellow (ink on yellow).
- 2px ink borders + hard offset shadows for cards; full pills for buttons/chips. No emoji. No soft pastel gradients.
