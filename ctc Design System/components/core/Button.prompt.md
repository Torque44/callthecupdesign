Primary call-to-action button — use for any clickable action; pill-shaped with ink border and a hard offset shadow.

```jsx
<Button variant="solid" size="md" onClick={pick}>Make your picks</Button>
<Button variant="outline" iconLeft={<Icon name="calendar" />}>Schedule</Button>
```

Variants: `solid` (cobalt, default), `accent` (hot pink), `ink`, `success`, `yellow` (ink text), `outline`, `ghost`. Sizes `sm | md | lg`. Props: `fullWidth`, `iconLeft`, `iconRight`, `disabled`, `as="a"` + `href`.
