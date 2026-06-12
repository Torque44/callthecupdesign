import * as React from 'react';

/** Circular ink-bordered disc with a 3-letter team code — the flag-free nation mark. */
export interface TeamCrestProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** 2–3 letter code, e.g. "ARG". */
  code: string;
  /** Disc hue (CSS color or token var). */
  color?: string;
  /** @default "md" */
  size?: 'sm' | 'md' | 'lg';
}
export function TeamCrest(props: TeamCrestProps): JSX.Element;
