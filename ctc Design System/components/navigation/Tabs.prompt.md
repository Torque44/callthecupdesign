Switch between sibling views — use for match tabs (Overview / Lineups / Stats) or filters.

```jsx
<Tabs items={[{value:'all',label:'All'},{value:'live',label:'Live'}]} defaultValue="all" onChange={setView} />
<Tabs variant="underline" items={tabs} value={view} onChange={setView} />
```

Variants: `pill` (default segmented) and `underline`. Controlled (`value`) or uncontrolled (`defaultValue`).
