import React from 'react';

/**
 * MUNDIAL FlagCrest — circular ink-bordered national flag chip.
 * Renders a real flag from the `flag-icons` set (load its CSS from CDN:
 * https://cdn.jsdelivr.net/gh/lipis/flag-icons@7/css/flag-icons.min.css).
 * Pass the ISO 3166-1 alpha-2 code as `iso` (e.g. "ar", "br", "gb-eng").
 */
export function FlagCrest({ iso, code, size = 'md', className = '', style = {}, ...rest }) {
  const classes = ['mun-flagcrest', `mun-crest--${size}`, className].filter(Boolean).join(' ');
  return (
    <span className={classes} style={style} title={code || iso} {...rest}>
      <span className={`fi fi-${iso} fis`} aria-hidden="true"></span>
    </span>
  );
}
