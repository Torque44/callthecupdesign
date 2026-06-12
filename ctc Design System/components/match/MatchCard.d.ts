import * as React from 'react';

/**
 * Fixture row: two crests, scores or kickoff time, and a status pill.
 * @startingPoint section="Match" subtitle="Fixture / scoreline card" viewport="700x220"
 */
export interface MatchCardProps extends React.HTMLAttributes<HTMLDivElement> {
  home: { code: string; name: string; color?: string; score?: number };
  away: { code: string; name: string; color?: string; score?: number };
  /** @default "upcoming" */
  status?: 'upcoming' | 'live' | 'ft';
  /** Live minute, e.g. "67'". */
  minute?: string;
  /** Kickoff time for upcoming fixtures. */
  time?: string;
  /** Left-side meta line, e.g. "Group F · MetLife". */
  meta?: React.ReactNode;
  interactive?: boolean;
}
export function MatchCard(props: MatchCardProps): JSX.Element;
