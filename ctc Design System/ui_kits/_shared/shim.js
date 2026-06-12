/* MUNDIAL — dev fallback shim.
   ONLY activates when the compiled _ds_bundle.js hasn't populated the namespace
   (e.g. local preview before a build). In production the real bundle wins.
   Mirrors the component class contracts in components.css. */
(function () {
  const existing = window.MundialDesignSystem_26db81 || {};
  const h = React.createElement;
  const cx = (...a) => a.filter(Boolean).join(' ');

  function Button({ children, variant = 'solid', size = 'md', fullWidth, iconLeft, iconRight, as = 'button', className = '', disabled, ...rest }) {
    const Tag = as;
    const extra = Tag === 'button' ? { disabled } : (disabled ? { 'aria-disabled': 'true' } : {});
    return h(Tag, { className: cx('mun-btn', 'mun-btn--' + size, variant !== 'solid' && 'mun-btn--' + variant, fullWidth && 'mun-btn--full', className), ...extra, ...rest },
      iconLeft && h('span', { className: 'mun-ic', 'aria-hidden': true }, iconLeft), children,
      iconRight && h('span', { className: 'mun-ic', 'aria-hidden': true }, iconRight));
  }
  function IconButton({ children, size = 'md', variant = 'solid', label, className = '', ...rest }) {
    return h('button', { className: cx('mun-iconbtn', 'mun-iconbtn--' + size, variant === 'ghost' && 'mun-iconbtn--ghost', className), 'aria-label': label, ...rest },
      h('span', { className: 'mun-ic', 'aria-hidden': true }, children));
  }
  function Tag({ children, variant = 'soft', color, dot, className = '', style = {}, ...rest }) {
    const s = { ...style };
    if (color) { if (variant === 'solid') s.background = color; else if (variant === 'outline') { s.borderColor = color; s.color = color; } else s.color = color; }
    return h('span', { className: cx('mun-tag', 'mun-tag--' + variant, className), style: s, ...rest },
      dot && h('span', { className: 'mun-tag__dot', 'aria-hidden': true }), children);
  }
  function Badge({ children, live, color, className = '', style = {}, ...rest }) {
    const s = { ...style }; if (color) s.background = color;
    if (live) return h('span', { className: cx('mun-badge', 'mun-badge--live', className), style: s, ...rest }, h('span', { className: 'mun-pulse', 'aria-hidden': true }), children || 'LIVE');
    return h('span', { className: cx('mun-badge', className), style: s, ...rest }, children);
  }
  function Card({ children, spectrum, interactive, flat, padded = true, className = '', ...rest }) {
    return h('div', { className: cx('mun-card', spectrum && 'mun-card--spectrum', interactive && 'mun-card--interactive', flat && 'mun-card--flat', className), ...rest },
      padded ? h('div', { className: 'mun-card__body' }, children) : children);
  }
  function Avatar({ src, alt = '', initials, color, size = 'md', className = '', style = {}, ...rest }) {
    const s = { ...style }; if (color) s.background = color;
    return h('span', { className: cx('mun-avatar', 'mun-avatar--' + size, className), style: s, ...rest }, src ? h('img', { src, alt }) : initials);
  }
  function ProgressBar({ value = 0, size = 'md', color, className = '', trackStyle = {}, ...rest }) {
    const pct = Math.max(0, Math.min(100, value));
    return h('div', { className: cx('mun-progress', 'mun-progress--' + size, className), role: 'progressbar', 'aria-valuenow': pct, style: trackStyle, ...rest },
      h('div', { className: 'mun-progress__fill', style: { width: pct + '%', background: color || undefined } }));
  }
  function Field(label, hint, inner, error) {
    return h('div', { className: 'mun-field' }, label && h('label', { className: 'mun-label' }, label), inner, (error || hint) && h('span', { className: cx('mun-hint', error && 'mun-hint--error') }, error || hint));
  }
  function Input({ label, hint, error, invalid, className = '', ...rest }) {
    const inv = invalid || !!error;
    return Field(label, hint, h('input', { className: cx('mun-input', inv && 'mun-input--invalid', className), ...rest }), error);
  }
  function Select({ label, hint, options, children, className = '', ...rest }) {
    return Field(label, hint, h('select', { className: cx('mun-select', className), ...rest }, options ? options.map(o => h('option', { key: o.value, value: o.value }, o.label)) : children));
  }
  function Switch({ checked, onChange, label, disabled, ...rest }) {
    return h('label', { className: 'mun-switch' },
      h('input', { type: 'checkbox', checked, onChange, disabled, ...rest }),
      h('span', { className: 'mun-switch__track' }, h('span', { className: 'mun-switch__thumb' })),
      label && h('span', { className: 'mun-switch__label' }, label));
  }
  function Tabs({ items = [], value, defaultValue, onChange, variant = 'pill', className = '' }) {
    const [internal, setInternal] = React.useState(defaultValue != null ? defaultValue : (items[0] && items[0].value));
    const active = value !== undefined ? value : internal;
    const select = (v) => { if (value === undefined) setInternal(v); onChange && onChange(v); };
    return h('div', { className: cx('mun-tabs', variant === 'underline' && 'mun-tabs--underline', className), role: 'tablist' },
      items.map(it => h('button', { key: it.value, role: 'tab', 'aria-selected': active === it.value, className: 'mun-tab', onClick: () => select(it.value) }, it.label)));
  }
  function TeamCrest({ code, color = 'var(--blue-500)', size = 'md', className = '', style = {}, ...rest }) {
    return h('span', { className: cx('mun-crest', 'mun-crest--' + size, className), style: { background: color, ...style }, ...rest }, code);
  }
  function FlagCrest({ iso, code, size = 'md', className = '', style = {}, ...rest }) {
    return h('span', { className: cx('mun-flagcrest', 'mun-crest--' + size, className), style, title: code || iso, ...rest }, h('span', { className: 'fi fi-' + iso + ' fis', 'aria-hidden': true }));
  }
  function MatchCard({ home, away, status = 'upcoming', minute, time, meta, interactive, className = '', ...rest }) {
    const showScore = status === 'live' || status === 'ft';
    const winner = showScore && home.score !== away.score ? (home.score > away.score ? 'home' : 'away') : null;
    const StatusTag = status === 'live' ? h(Tag, { variant: 'solid', color: 'var(--red-500)', dot: true }, minute || 'LIVE')
      : status === 'ft' ? h(Tag, { variant: 'outline' }, 'Full time') : h(Tag, { variant: 'soft' }, time || 'TBD');
    const Side = (side, team) => h('div', { className: 'mun-match__row' },
      h('div', { className: 'mun-team' }, h(TeamCrest, { code: team.code, color: team.color, size: 'md' }),
        h('span', { className: 'mun-match__name', style: winner && winner !== side ? { color: 'var(--text-muted)' } : undefined }, team.name)),
      showScore && h('span', { className: cx('mun-match__score', winner && winner !== side && 'mun-match__score--dim') }, team.score));
    return h('div', { className: cx('mun-match', interactive && 'mun-match--interactive', className), ...rest },
      h('div', { className: 'mun-match__head' }, h('span', { className: 'mun-match__meta' }, meta), StatusTag),
      Side('home', home), Side('away', away));
  }
  function PredictionBar({ home = 33, draw = 34, away = 33, homeLabel = 'HOME', awayLabel = 'AWAY', homeColor = 'var(--blue-500)', drawColor = 'var(--ink-300)', awayColor = 'var(--magenta-500)', className = '', ...rest }) {
    return h('div', { className: cx('mun-predbar', className), ...rest },
      h('div', { className: 'mun-predbar__track' },
        h('div', { className: 'mun-predbar__seg', style: { width: home + '%', background: homeColor } }),
        h('div', { className: 'mun-predbar__seg', style: { width: draw + '%', background: drawColor } }),
        h('div', { className: 'mun-predbar__seg', style: { width: away + '%', background: awayColor } })),
      h('div', { className: 'mun-predbar__legend' },
        h('span', null, h('span', { className: 'mun-predbar__pct' }, home + '%'), ' ' + homeLabel),
        h('span', null, 'DRAW ' + draw + '%'),
        h('span', null, awayLabel + ' ', h('span', { className: 'mun-predbar__pct' }, away + '%'))));
  }

  // Merge: real compiled bundle wins; shim only fills components not yet in the
  // live bundle (e.g. ones added this turn, before the next compile).
  const shimmed = { Button, IconButton, Tag, Badge, Card, Avatar, ProgressBar, Input, Select, Switch, Tabs, TeamCrest, FlagCrest, MatchCard, PredictionBar };
  window.MundialDesignSystem_26db81 = Object.assign({}, shimmed, existing);
  window.__MUN_SHIM__ = true;
})();
