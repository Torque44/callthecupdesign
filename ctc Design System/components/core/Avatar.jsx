import React from 'react';

/**
 * MUNDIAL Avatar — circular ink-bordered avatar. Pass `src` for an image,
 * otherwise `initials` render on a `color` disc.
 */
export function Avatar({ src, alt = '', initials, color, size = 'md', className = '', style = {}, ...rest }) {
  const classes = ['mun-avatar', `mun-avatar--${size}`, className].filter(Boolean).join(' ');
  const s = { ...style };
  if (color) s.background = color;
  return (
    <span className={classes} style={s} {...rest}>
      {src ? <img src={src} alt={alt} /> : initials}
    </span>
  );
}
