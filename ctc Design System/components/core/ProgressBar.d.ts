import * as React from 'react';

/** Ink-bordered pill progress / percentage bar. */
export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 0–100. */
  value?: number;
  /** @default "md" */
  size?: 'sm' | 'md' | 'lg';
  /** Fill hue (CSS color or token var). */
  color?: string;
  trackStyle?: React.CSSProperties;
}
export function ProgressBar(props: ProgressBarProps): JSX.Element;
