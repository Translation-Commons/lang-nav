import { CoverageMode } from '../columnSpans';
import { formatCount, formatShare } from '../coverageFormat';
import { TIER_TEXT_CLASS } from '../tierClasses';

import type { StoryContext, StoryStep } from './storySteps';

export function getPeopleSteps({ data, lead, unsupported }: StoryContext): StoryStep[] {
  const n = data.languages.length;
  const totalSpeakers = data.totalSpeakers || 1;
  const leadReach = lead.speakerCount / totalSpeakers;
  const mode = CoverageMode.Speakers;

  return [
    {
      id: 'count-people',
      chapter: 'Count people',
      mode,
      title: 'Now count people.',
      body: (
        <>
          Each language is now as wide as its number of speakers. A few big languages take up most
          of every row. Thousands of small ones get squeezed into thin lines on the right.
        </>
      ),
    },
    {
      id: 'lead-reach',
      chapter: 'Count people',
      mode,
      highlight: lead.factor,
      title: `${lead.label} again.`,
      body: (
        <>
          Its {formatCount(lead.languageCount)} languages now fill{' '}
          <strong className={TIER_TEXT_CLASS[lead.tier]}>{formatShare(leadReach)}</strong> of the
          row.
          {leadReach >= 0.8 && ' Counted by people, it looks close to complete.'}
        </>
      ),
    },
    {
      id: 'the-gap',
      chapter: 'The gap',
      mode,
      title: 'The languages with nothing.',
      body: (
        <>
          <strong>{formatCount(unsupported.languageCount)}</strong> languages (
          {formatShare(unsupported.languageCount / n)}) have none of these {data.rows.length}{' '}
          technologies. Together they have only{' '}
          <strong>{formatShare(unsupported.speakerCount / totalSpeakers)}</strong> of all speakers.
          That is why they barely show up when you count people, and take up so much room when you
          count languages.
        </>
      ),
    },
  ];
}
