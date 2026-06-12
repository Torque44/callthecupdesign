import * as React from 'react';

/** Ink-bordered toggle switch. Controlled via `checked` + `onChange`. */
export interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  checked?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  label?: string;
  disabled?: boolean;
}
export function Switch(props: SwitchProps): JSX.Element;
