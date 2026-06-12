import * as React from 'react';

/** Ink-bordered text input with optional label, hint, and error. */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  /** Error message — also forces the invalid state. */
  error?: string;
  invalid?: boolean;
}
export function Input(props: InputProps): JSX.Element;
