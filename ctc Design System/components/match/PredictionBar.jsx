import React from 'react';

/**
 * MUNDIAL PredictionBar — a 3-segment win / draw / win probability bar.
 * Values are percentages and should sum to ~100.
 */
export function PredictionBar({
  home = 33,
  draw = 34,
  away = 33,
  homeLabel = 'HOME',
  awayLabel = 'AWAY',
  homeColor = 'var(--blue-500)',
  drawColor = 'var(--ink-300)',
  awayColor = 'var(--magenta-500)',
  className = '',
  ...rest
}) {
  const classes = ['mun-predbar', className].filter(Boolean).join(' ');
  return (
    <div className={classes} {...rest}>
      <div className="mun-predbar__track">
        <div className="mun-predbar__seg" style={{ width: `${home}%`, background: homeColor }} />
        <div className="mun-predbar__seg" style={{ width: `${draw}%`, background: drawColor }} />
        <div className="mun-predbar__seg" style={{ width: `${away}%`, background: awayColor }} />
      </div>
      <div className="mun-predbar__legend">
        <span><span className="mun-predbar__pct">{home}%</span> {homeLabel}</span>
        <span>DRAW {draw}%</span>
        <span>{awayLabel} <span className="mun-predbar__pct">{away}%</span></span>
      </div>
    </div>
  );
}
