import React from 'react';

/**
 * MUNDIAL TeamCrest — circular ink-bordered disc with a 3-letter team code.
 * The brand's flag-free way of representing nations.
 */
export function TeamCrest({ code, color = 'var(--blue-500)', size = 'md', className = '', style = {}, ...rest }) {
  const classes = ['mun-crest', `mun-crest--${size}`, className].filter(Boolean).join(' ');
  return (
    <span className={classes} style={{ background: color, ...style }} {...rest}>
      {code}
    </span>
  );
}
