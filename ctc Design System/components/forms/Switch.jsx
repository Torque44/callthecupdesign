import React from 'react';

/**
 * MUNDIAL Switch — ink-bordered toggle. Controlled via `checked` + `onChange`.
 */
export function Switch({ checked, onChange, label, id, disabled = false, ...rest }) {
  const swId = id || (label ? `sw-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined);
  return (
    <label className="mun-switch" htmlFor={swId}>
      <input
        id={swId}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        {...rest}
      />
      <span className="mun-switch__track"><span className="mun-switch__thumb" /></span>
      {label && <span className="mun-switch__label">{label}</span>}
    </label>
  );
}
