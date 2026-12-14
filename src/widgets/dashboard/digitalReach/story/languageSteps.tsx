import { DigitalSupportFactor } from '@entities/tech/digitalSupport/DigitalSupportTypes';

import { CoverageMode } from '../columnSpans';
import { formatCount, formatShare } from '../coverageFormat';
import { TIER_TEXT_CLASS } from '../tierClasses';

import type { StoryContext, StoryStep } from './storySteps';

export function getLanguageSteps({ data, lead }: StoryContext): StoryStep[] {
  const n = data.languages.length;
  const widest = data.rows.reduce((a, b) => (b.languageCount > a.languageCount ? b : a));
  const leadClass = TIER_TEXT_CLASS[lead.tier];
  const chapter = 'Count languages';
  const mode = CoverageMode.Languages;

  const steps: StoryStep[] = [
    {
      id: 'count-languages',
      chapter,
      mode,
      title: 'Every column is one language.',
      body: (
        <>
          All {formatCount(n)} languages, from the most spoken on the left to the least on the
          right, each given the same width. A mark means the technology in that row supports the
          language.
        </>
      ),
    },
    {
      id: 'lead-coverage',
      chapter,
      mode,
      highlight: lead.factor,
      title: `${lead.label} sticks to the big languages.`,
      body: (
        <>
          It supports <strong className={leadClass}>{formatCount(lead.languageCount)}</strong>{' '}
          languages, and most of its marks are on the left, where the most spoken languages are.
          That is <strong className={leadClass}>{formatShare(lead.languageCount / n)}</strong> of
          all languages.
        </>
      ),
    },
  ];
  if (widest.factor === lead.factor) return steps;

  steps.push({
    id: 'widest-coverage',
    chapter,
    mode,
    highlight: widest.factor,
    title: `${widest.label} covers the most languages.`,
    body: (
      <>
        It supports{' '}
        <strong className={TIER_TEXT_CLASS[widest.tier]}>
          {formatCount(widest.languageCount)}
        </strong>{' '}
        languages ({formatShare(widest.languageCount / n)}), including many small ones on the right.
        {widest.factor === DigitalSupportFactor.Keyman &&
          ' A lot of these keyboards were made by people who speak the language.'}
      </>
    ),
  });
  return steps;
}
