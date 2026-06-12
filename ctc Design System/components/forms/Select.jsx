import React from 'react';

/**
 * MUNDIAL Select — ink-bordered native select with custom chevron.
 * Pass `options` as [{value, label}] or use children <option>s.
 */
export function Select({ label, hint, id, options, children, className = '', ...rest }) {
  const selId = id || (label ? `sel-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined);
  return (
    <div className="mun-field">
      {label && <label className="mun-label" htmlFor={selId}>{label}</label>}
      <select id={selId} className={['mun-select', className].filter(Boolean).join(' ')} {...rest}>
        {options
          ? options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)
          : children}
      </select>
      {hint && <span className="mun-hint">{hint}</span>}
    </div>
  );
}
