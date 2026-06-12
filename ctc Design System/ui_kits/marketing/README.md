# Marketing UI kit — Homepage

The MUNDIAL marketing homepage. Poster-magazine landing built on the design-system primitives.

## Screens
- `index.html` — full homepage: sticky nav, ink hero with live ticker, the interactive **prediction bracket map**, today's fixtures (MatchCard grid), stat band, footer.
- `BracketMap.jsx` — the signature interactive knockout bracket. Tap a team to advance them; picks propagate Quarter-finals → Semi-finals → Final → Champion. Fixed design-coordinate layout with SVG elbow connectors.
- `marketing.css` — page + bracket styles (kit-specific, not part of the shipped DS).

## Composition
Uses `Button`, `IconButton`, `Tag`, `MatchCard`, `TeamCrest` from the bundle and `MUN_DATA` from `../_shared/data.js`. Lucide icons via CDN.

## Notes
- The page loads the compiled `_ds_bundle.js`; `../_shared/shim.js` is a guarded dev fallback that only activates if the bundle hasn't populated the namespace (local preview). In production the real bundle wins.
