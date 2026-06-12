import * as React from 'react';

/** Three-segment win / draw / win probability bar. Values are percentages. */
export interface PredictionBarProps extends React.HTMLAttributes<HTMLDivElement> {
  home?: number;
  draw?: number;
  away?: number;
  homeLabel?: string;
  awayLabel?: string;
  homeColor?: string;
  drawColor?: string;
  awayColor?: string;
}
export function PredictionBar(props: PredictionBarProps): JSX.Element;
