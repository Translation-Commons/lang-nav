import React from 'react';

import { formatCount } from '../digitalReach/coverageFormat';

type Props = { shown: number; rated: number };

const FallingSilentFooter: React.FC<Props> = ({ shown, rated }) => (
  <p className="text-xs/relaxed text-muted-foreground">
    Shows {formatCount(shown)} of the {formatCount(rated)} living ISO 639-3 languages that have both
    a Glottolog endangerment rating and coordinates. With filters on, families and isolates count as
    gone when every language left after filtering is lost. Some languages ISO lists as living are
    rated extinct by Glottolog; they appear in grey. Speaker counts are the app&apos;s best
    population estimate, and a language&apos;s region is the UN continent where most of its speakers
    live.
  </p>
);

export default FallingSilentFooter;
