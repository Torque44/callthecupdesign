import React from 'react';

/**
 * MUNDIAL Badge — small count / status badge. `live` renders a pulsing
 * broadcast indicator instead of a count.
 */
export function Badge({ children, live = false, color, className = '', style = {}, ...rest }) {
  const classes = ['mun-badge', live ? 'mun-badge--live' : '', className].filter(Boolean).join(' ');
  const s = { ...style };
  if (color) s.background = color;
  if (live) {
    return (
      <span className={classes} style={s} {...rest}>
        <span className="mun-pulse" aria-hidden="true" />
        {children || 'LIVE'}
      </span>
    );
  }
  return <span className={classes} style={s} {...rest}>{children}</span>;
}
