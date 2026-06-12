# Mobile UI kit

The MUNDIAL iOS app, shown in a device frame with working bottom-tab navigation.

## Screens (one interactive phone)
- **Today** — bracket-progress CTA card, live matches, upcoming fixtures.
- **Bracket** — a mobile mini prediction map; tap teams to advance through to the semi-final.
- **Board** — global leaderboard with the player's own row highlighted.

## Files
- `index.html` — composes the screens inside `IOSDevice` with a custom bottom tab bar.
- `mobile.css` — mobile screen styles (header, compact match rows, CTA, tab bar, mini-bracket).
- `ios-frame.jsx` — starter iOS device frame (status bar, dynamic island, home indicator).

Uses `Tag`, `Button`, `TeamCrest` from the bundle, `MUN_DATA`, Lucide icons via CDN.
