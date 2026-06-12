import React from 'react';

/**
 * MUNDIAL Tabs / Segmented control. Pass `items` as [{value, label}].
 * Controlled via `value` + `onChange`, or uncontrolled with `defaultValue`.
 */
export function Tabs({ items = [], value, defaultValue, onChange, variant = 'pill', className = '' }) {
  const [internal, setInternal] = React.useState(defaultValue ?? items[0]?.value);
  const active = value !== undefined ? value : internal;
  const select = (v) => {
    if (value === undefined) setInternal(v);
    onChange && onChange(v);
  };
  const classes = ['mun-tabs', variant === 'underline' ? 'mun-tabs--underline' : '', className].filter(Boolean).join(' ');
  return (
    <div className={classes} role="tablist">
      {items.map((it) => (
        <button
          key={it.value}
          role="tab"
          aria-selected={active === it.value}
          className="mun-tab"
          onClick={() => select(it.value)}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}
