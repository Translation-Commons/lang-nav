import React from 'react';

import { RiskStatus } from '@entities/language/vitality/VitalityTypes';

import { formatCount } from '../digitalReach/coverageFormat';

import { FadingLanguage } from './fallingSilentData';
import { getMedianSpeakers } from './lossSummary';
import { SPEAKERS_SECTION_ID } from './sections';
import SpeakerSwarm from './SpeakerSwarm';

type Props = {
  langs: FadingLanguage[];
  threshold: number;
  colors: Record<RiskStatus, string>;
};

const SpeakersSection: React.FC<Props> = ({ langs, threshold, colors }) => {
  const safeMedian = getMedianSpeakers(langs, RiskStatus.Safe);
  const criticalMedian = getMedianSpeakers(langs, RiskStatus.Critically);

  return (
    <section id={SPEAKERS_SECTION_ID} className="flex min-w-0 flex-col gap-1 rounded-xl border p-4">
      <h2 className="text-base font-semibold">How many speakers are left?</h2>
      <p className="pb-2 text-xs text-muted-foreground">
        Each dot is a language, placed by its number of speakers on a logarithmic scale. The line on
        each row marks its median.
        {safeMedian != null && criticalMedian != null && (
          <>
            {' '}
            The median population is {formatCount(safeMedian)} for safe languages and{' '}
            {formatCount(criticalMedian)} for critically endangered ones.
          </>
        )}
      </p>
      <SpeakerSwarm langs={langs} threshold={threshold} colors={colors} />
    </section>
  );
};

export default SpeakersSection;
