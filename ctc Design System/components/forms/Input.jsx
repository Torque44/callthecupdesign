import React from 'react';

/**
 * MUNDIAL Input — ink-bordered text input with optional label + hint.
 */
export function Input({
  label,
  hint,
  error,
  id,
  className = '',
  invalid = false,
  ...rest
}) {
  const inputId = id || (label ? `in-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined);
  const isInvalid = invalid || !!error;
  return (
    <div className="mun-field">
      {label && <label className="mun-label" htmlFor={inputId}>{label}</label>}
      <input
        id={inputId}
        className={['mun-input', isInvalid ? 'mun-input--invalid' : '', className].filter(Boolean).join(' ')}
        aria-invalid={isInvalid || undefined}
        {...rest}
      />
      {(error || hint) && (
        <span className={['mun-hint', error ? 'mun-hint--error' : ''].filter(Boolean).join(' ')}>{error || hint}</span>
      )}
    </div>
  );
}
