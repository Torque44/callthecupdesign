# Assets

MUNDIAL is a typographic, pattern-led brand — it ships marks and motifs, not a library of illustrations.

## Brand marks
- **Wordmark:** `MUNDIAL` set in Archivo Black, uppercase, tracking −0.03em. The trailing `DIAL` (or just the second half) takes an accent color or the spectrum gradient. See the *Wordmark & lockup* card in `guidelines/brand-wordmark.card.html`.
- **Ball mark:** `logo-mark.svg` — a spectrum-gradient disc with a 7px ink ring. The abstract stand-in for a football; pairs left of the wordmark in the lockup. In product UI it's rendered with CSS (`--grad-spectrum` + ink border) at small sizes.

## Tournament artifacts
- **`trophy.svg`** — an original flat, ink-outlined gold cup (a generic chalice — *not* FIFA's trademarked trophy sculpture). Use as a hero/section graphic, ideally on a yellow or paper field.
- **`ball.svg`** — a classic paneled match ball, ink seams on white. Works on ink, color, or paper.
- Both are flat and poster-style to match the brand. See `guidelines/brand-artifacts.card.html`.

## National flags
Real country flags come from the **`flag-icons`** set (CDN: `https://cdn.jsdelivr.net/gh/lipis/flag-icons@7/css/flag-icons.min.css`), rendered by the **`FlagCrest`** component inside the ink-bordered circular crest. The flag-free color-disc alternative is `TeamCrest`. See `guidelines/brand-flags.card.html`. (Public-domain flag designs; no flag binaries are stored here.)

## Patterns / motifs
Authored as pure-CSS utilities in `tokens/patterns.css` — geometric collage tiles `.mun-xgrid`, `.mun-diamonds`, `.mun-checker`, `.mun-rings`, `.mun-zigzag`, `.mun-dotgrid`, `.mun-stitch`, plus `.mun-halftone`, `.mun-pitch-grid`, and `.mun-spectrum-rule`. Set the foreground via the `--pat` custom property. Layer them over flat host-city color tiles for the illustrative collage backgrounds rather than using raster textures.

## Iconography
**Lucide** (CDN: `unpkg.com/lucide`) — clean 2px-stroke geometric line icons. Loaded per-page and rendered via `data-lucide` attributes + `lucide.createIcons()`. No icon binaries are stored here. See the *Iconography* section of the root `readme.md`.

> Substitution note: no brand icon set was provided, so Lucide is a chosen default — swap freely for a house set.
