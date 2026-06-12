import React from 'react';
import { TeamCrest } from './TeamCrest.jsx';
import { Tag } from '../core/Tag.jsx';

/**
 * MUNDIAL MatchCard — a fixture row with two crests, scores or kickoff,
 * and a status. `status`: 'upcoming' | 'live' | 'ft'.
 */
export function MatchCard({
  home,
  away,
  status = 'upcoming',
  minute,
  time,
  meta,
  interactive = false,
  className = '',
  ...rest
}) {
  const classes = ['mun-match', interactive ? 'mun-match--interactive' : '', className].filter(Boolean).join(' ');
  const showScore = status === 'live' || status === 'ft';
  const winner = showScore && home.score !== away.score
    ? (home.score > away.score ? 'home' : 'away') : null;

  const StatusTag = () => {
    if (status === 'live') return <Tag variant="solid" color="var(--red-500)" dot>{minute || 'LIVE'}</Tag>;
    if (status === 'ft') return <Tag variant="outline">Full time</Tag>;
    return <Tag variant="soft">{time || 'TBD'}</Tag>;
  };

  const Side = ({ side, team }) => (
    <div className="mun-match__row">
      <div className="mun-team">
        <TeamCrest code={team.code} color={team.color} size="md" />
        <span className="mun-match__name" style={winner && winner !== side ? { color: 'var(--text-muted)' } : undefined}>{team.name}</span>
      </div>
      {showScore && (
        <span className={['mun-match__score', winner && winner !== side ? 'mun-match__score--dim' : ''].filter(Boolean).join(' ')}>
          {team.score}
        </span>
      )}
    </div>
  );

  return (
    <div className={classes} {...rest}>
      <div className="mun-match__head">
        <span className="mun-match__meta">{meta}</span>
        <StatusTag />
      </div>
      <Side side="home" team={home} />
      <Side side="away" team={away} />
    </div>
  );
}
