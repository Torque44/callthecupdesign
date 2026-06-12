import * as React from 'react';

/**
 * Ink-bordered surface with hard offset shadow — the system's default container.
 * @startingPoint section="Core" subtitle="Poster card with spectrum rule" viewport="700x220"
 */
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Add the rainbow top-rule signature. */
  spectrum?: boolean;
  /** Hover lift + grow shadow. */
  interactive?: boolean;
  /** Remove the shadow. */
  flat?: boolean;
  /** Wrap children in padded body. @default true */
  padded?: boolean;
}
export function Card(props: CardProps): JSX.Element;
