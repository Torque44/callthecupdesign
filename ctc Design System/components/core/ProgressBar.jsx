import React from 'react';

/**
 * MUNDIAL ProgressBar — ink-bordered pill progress / percentage bar.
 * `value` 0–100. `color` sets the fill hue.
 */
export function ProgressBar({ value = 0, size = 'md', color, className = '', trackStyle = {}, ...rest }) {
  const classes = ['mun-progress', `mun-progress--${size}`, className].filter(Boolean).join(' ');
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className={classes} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} style={trackStyle} {...rest}>
      <div className="mun-progress__fill" style={{ width: `${pct}%`, background: color || undefined }} />
    </div>
  );
}
