import React from 'react';

import { cn } from '@shared/lib/utils';

type Props = {
  score: number;
  className?: string;
};

/** A 0-100 digital support score drawn as a native meter, shared with the scorecard's Meter design */
const DigitalSupportScoreMeter: React.FC<Props> = ({ score, className }) => {
  return (
    <meter
      min={0} // Extinct
      low={30} // Rarely supported -- below this, the meter is colored red
      high={75} // -- below this, the meter is colored yellow
      optimum={85} // Functional just not always fully supported -- tells the renderer that high and above is green
      max={100} // Fully supported
      value={score}
      className={cn('w-full min-w-4', className)}
    />
  );
};

export default DigitalSupportScoreMeter;
