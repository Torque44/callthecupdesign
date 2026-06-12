import React from 'react';

/**
 * MUNDIAL Tag — mono uppercase chip. Use `color` for a custom hue
 * (any CSS color / token), `dot` to show a leading status dot.
 */
export function Tag({
  children,
  variant = 'soft',
  color,
  dot = false,
  className = '',
  style = {},
  ...rest
}) {
  const classes = ['mun-tag', `mun-tag--${variant}`, className].filter(Boolean).join(' ');
  const s = { ...style };
  if (color) {
    if (variant === 'solid') s.background = color;
    else if (variant === 'outline') { s.borderColor = color; s.color = color; }
    else s.color = color;
  }
  return (
    <span className={classes} style={s} {...rest}>
      {dot && <span className="mun-tag__dot" aria-hidden="true" />}
      {children}
    </span>
  );
}
