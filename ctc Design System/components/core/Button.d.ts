import * as React from 'react';

/**
 * Primary action button — pill shape, ink border, hard offset shadow.
 * @startingPoint section="Core" subtitle="Pill button, all variants" viewport="700x150"
 */
export interface ButtonProps extends React.HTMLAttributes<HTMLElement> {
  /** Visual style. @default "solid" */
  variant?: 'solid' | 'accent' | 'ink' | 'success' | 'yellow' | 'outline' | 'ghost';
  /** @default "md" */
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  /** Render as a different element, e.g. "a". @default "button" */
  as?: 'button' | 'a';
  disabled?: boolean;
  href?: string;
}
export function Button(props: ButtonProps): JSX.Element;
