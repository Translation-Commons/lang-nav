import React from 'react';

import DigitalSupportScoreMeter from '@entities/tech/digitalSupport/DigitalSupportScoreMeter';

import { cn } from '@shared/lib/utils';

type Props = {
  score: number;
  className?: string;
};

/** A 0-100 scorecard score as a small meter followed by the number, in a fixed-width column. */
const DigitalSupportScore: React.FC<Props> = ({ score, className }) => {
  const hasScore = Number.isFinite(score);

  return (
    <span className={cn('flex shrink-0 items-center gap-2', className)}>
      <span aria-hidden="true" className="flex w-16 @max-xs:hidden">
        {hasScore && <DigitalSupportScoreMeter score={score} />}
      </span>
      <span className="w-7 text-right tabular-nums">
        {hasScore ? (
          <>
            {score.toFixed(0)} <span className="sr-only">out of 100</span>
          </>
        ) : (
          <span className="text-muted-foreground" title="Not enough data to score">
            — <span className="sr-only">No score</span>
          </span>
        )}
      </span>
    </span>
  );
};

export default DigitalSupportScore;
