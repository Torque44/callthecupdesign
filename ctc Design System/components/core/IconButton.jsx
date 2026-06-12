import React from 'react';

/** MUNDIAL IconButton — square pill housing a single icon. */
export function IconButton({
  children,
  size = 'md',
  variant = 'solid',
  label,
  className = '',
  ...rest
}) {
  const classes = [
    'mun-iconbtn',
    `mun-iconbtn--${size}`,
    variant === 'ghost' ? 'mun-iconbtn--ghost' : '',
    className,
  ].filter(Boolean).join(' ');
  return (
    <button className={classes} aria-label={label} {...rest}>
      <span className="mun-ic" aria-hidden="true">{children}</span>
    </button>
  );
}
