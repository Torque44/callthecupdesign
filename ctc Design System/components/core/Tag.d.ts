import * as React from 'react';

/** Mono uppercase chip for status, group, and metadata labels. */
export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** @default "soft" */
  variant?: 'soft' | 'solid' | 'outline';
  /** Custom hue (CSS color or token var). */
  color?: string;
  /** Show a leading status dot. */
  dot?: boolean;
}
export function Tag(props: TagProps): JSX.Element;
