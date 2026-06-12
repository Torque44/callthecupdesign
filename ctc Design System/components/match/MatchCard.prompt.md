Fixture / scoreline card — the core schedule + match-center unit; shows two teams, score or kickoff, and status.

```jsx
<MatchCard
  meta="Group F · MetLife"
  status="live" minute="67'"
  home={{ code:'ARG', name:'Argentina', color:'var(--cyan-500)', score:2 }}
  away={{ code:'BRA', name:'Brazil', color:'var(--yellow-500)', score:1 }}
  interactive
/>
```

`status`: `upcoming` (shows `time`), `live` (shows `minute`), `ft`. The losing side dims automatically.
