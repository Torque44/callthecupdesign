import * as React from 'react';

/** Small count / status badge. `live` renders a pulsing broadcast indicator. */
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  live?: boolean;
  /** Background hue (CSS color or token var). */
  color?: string;
}
export function Badge(props: BadgeProps): JSX.Element;
