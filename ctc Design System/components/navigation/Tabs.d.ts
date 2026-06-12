import * as React from 'react';

/**
 * Segmented tabs for switching views (Overview / Lineups / Stats).
 * @startingPoint section="Navigation" subtitle="Pill & underline tabs" viewport="700x120"
 */
export interface TabsProps {
  items: { value: string; label: React.ReactNode }[];
  /** Controlled active value. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** @default "pill" */
  variant?: 'pill' | 'underline';
  className?: string;
}
export function Tabs(props: TabsProps): JSX.Element;
