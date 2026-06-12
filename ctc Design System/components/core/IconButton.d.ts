import * as React from 'react';

/** Square pill housing a single icon. Always pass an accessible `label`. */
export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 'sm' | 'md';
  variant?: 'solid' | 'ghost';
  /** Accessible label (aria-label). */
  label: string;
  children: React.ReactNode;
}
export function IconButton(props: IconButtonProps): JSX.Element;
