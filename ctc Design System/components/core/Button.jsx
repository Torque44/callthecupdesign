import React from 'react';

/**
 * MUNDIAL Button — pill-shaped poster button with ink border + hard shadow.
 */
export function Button({
  children,
  variant = 'solid',
  size = 'md',
  fullWidth = false,
  iconLeft = null,
  iconRight = null,
  as = 'button',
  className = '',
  disabled = false,
  ...rest
}) {
  const Tag = as;
  const classes = [
    'mun-btn',
    `mun-btn--${size}`,
    variant !== 'solid' ? `mun-btn--${variant}` : '',
    fullWidth ? 'mun-btn--full' : '',
    className,
  ].filter(Boolean).join(' ');

  const extra = {};
  if (Tag === 'button') extra.disabled = disabled;
  else if (disabled) extra['aria-disabled'] = 'true';

  return (
    <Tag className={classes} {...extra} {...rest}>
      {iconLeft && <span className="mun-ic" aria-hidden="true">{iconLeft}</span>}
      {children}
      {iconRight && <span className="mun-ic" aria-hidden="true">{iconRight}</span>}
    </Tag>
  );
}
