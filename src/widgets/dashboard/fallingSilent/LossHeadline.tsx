import React from 'react';

import { formatCount, formatShare } from '../digitalReach/coverageFormat';

import { formatSpeakers } from './LossPanel';
import { LossSummary } from './lossSummary';

const LossHeadline: React.FC<{ summary: LossSummary; isToday: boolean }> = ({
  summary,
  isToday,
}) => (
  <div aria-live="polite" className="flex max-w-2xl flex-col gap-1">
    {isToday ? (
      <>
        <p className="text-3xl/tight font-semibold tracking-tight">
          {formatCount(summary.total)} languages are still spoken.
        </p>
        <p className="text-sm text-muted-foreground">
          If nothing changes, the most fragile go first. Press play to watch them fall silent.
        </p>
      </>
    ) : (
      <>
        <p className="text-3xl/tight font-semibold tracking-tight">
          <span className="tabular-nums">{formatCount(summary.lost)}</span> languages fall silent.
        </p>
        <p className="text-sm text-muted-foreground">
          {summary.familiesGone.length > 0 && (
            <>
              <strong className="text-foreground">
                {formatCount(summary.familiesGone.length)} whole language families
              </strong>{' '}
              vanish with them.{' '}
            </>
          )}
          Yet together they have only {formatSpeakers(summary.speakersLost)} speakers,{' '}
          <strong className="text-foreground">
            {formatShare(summary.speakersLost / summary.speakersTotal)}
          </strong>{' '}
          of everyone on this map.
        </p>
      </>
    )}
  </div>
);

export default LossHeadline;
