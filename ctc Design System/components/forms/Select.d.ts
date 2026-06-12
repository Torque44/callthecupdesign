import * as React from 'react';

/** Ink-bordered native select with custom chevron. */
export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  /** Convenience option list; alternatively pass <option> children. */
  options?: { value: string; label: string }[];
}
export function Select(props: SelectProps): JSX.Element;
