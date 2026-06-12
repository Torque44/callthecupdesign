Single-line text input with label and hint/error — use in forms (join, profile, search).

```jsx
<Input label="Email" type="email" placeholder="you@example.com" hint="We never share it." />
<Input label="Username" error="Already taken" />
```

Props: `label`, `hint`, `error` (forces invalid), `invalid`, plus all native input attrs.
