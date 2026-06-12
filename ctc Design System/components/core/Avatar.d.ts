import * as React from 'react';

/** Circular ink-bordered avatar. Image via `src`, else `initials` on a `color` disc. */
export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  src?: string;
  alt?: string;
  initials?: string;
  color?: string;
  /** @default "md" */
  size?: 'sm' | 'md' | 'lg';
}
export function Avatar(props: AvatarProps): JSX.Element;
