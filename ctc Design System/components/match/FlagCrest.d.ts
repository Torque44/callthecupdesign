import * as React from 'react';

/**
 * Circular ink-bordered national flag chip (real flags via the `flag-icons` set).
 * Load the flag-icons CSS from CDN. The flag-free color-disc alternative is `TeamCrest`.
 */
export interface FlagCrestProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** ISO 3166-1 alpha-2 code, e.g. "ar", "br", "gb-eng". */
  iso: string;
  /** Optional 3-letter code used as the tooltip/label. */
  code?: string;
  /** @default "md" */
  size?: 'sm' | 'md' | 'lg';
}
export function FlagCrest(props: FlagCrestProps): JSX.Element;
