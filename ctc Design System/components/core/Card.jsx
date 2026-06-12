import React from 'react';

/**
 * MUNDIAL Card — ink-bordered surface with hard offset shadow.
 * `spectrum` adds the rainbow top-rule signature; `interactive` adds hover lift.
 */
export function Card({
  children,
  spectrum = false,
  interactive = false,
  flat = false,
  padded = true,
  className = '',
  ...rest
}) {
  const classes = [
    'mun-card',
    spectrum ? 'mun-card--spectrum' : '',
    interactive ? 'mun-card--interactive' : '',
    flat ? 'mun-card--flat' : '',
    className,
  ].filter(Boolean).join(' ');
  return (
    <div className={classes} {...rest}>
      {padded ? <div className="mun-card__body">{children}</div> : children}
    </div>
  );
}
