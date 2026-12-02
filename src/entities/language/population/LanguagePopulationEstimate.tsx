import React from 'react';

import Hoverable from '@features/layers/hovercard/Hoverable';

import { getSpeakingOrWritingFocus } from '@entities/lib/getSpeakingOrWritingFocus';
import { PopulationSourceCategory } from '@entities/locale/LocaleTypes';
import PopulationFocus from '@entities/types/PopulationFocus';

import CountOfPeople from '@shared/ui/CountOfPeople';
import Deemphasized from '@shared/ui/Deemphasized';
import { Skeleton } from '@shared/ui/skeleton';

import type { LanguageData } from '../LanguageTypes';

import LanguagePopulationOfDescendants from './LanguagePopulationFromDescendants';
import LanguagePopulationFromLocales from './LanguagePopulationFromLocales';

export const LanguagePopulationEstimate: React.FC<{
  lang?: LanguageData;
  focus: PopulationFocus;
  compact?: boolean;
}> = ({ lang, focus, compact = false }) => {
  if (!lang) return <Skeleton className="h-4 w-full" />;

  const speakingOrWriting = getSpeakingOrWritingFocus(lang, focus);
  const pop = lang.pop[speakingOrWriting];

  if (pop.estimate == null) return <Deemphasized>no data</Deemphasized>;

  switch (pop.source ?? PopulationSourceCategory.Other) {
    case PopulationSourceCategory.AggregatedFromTerritories:
      return (
        <LanguagePopulationFromLocales
          lang={lang}
          speakingOrWriting={speakingOrWriting}
          compact={compact}
        />
      );
    case PopulationSourceCategory.AggregatedFromLanguages:
      return (
        <LanguagePopulationOfDescendants
          lang={lang}
          speakingOrWriting={speakingOrWriting}
          compact={compact}
        />
      );
    case PopulationSourceCategory.Algorithmic:
      return (
        <Hoverable hoverContent="Algorithmically derived estimate based on various data sources.">
          <CountOfPeople count={pop.estimate} compact={compact} />
        </Hoverable>
      );
    case PopulationSourceCategory.Other:
      return (
        <Hoverable hoverContent="From various internet databases, working to get more citations">
          <CountOfPeople count={pop.estimate} compact={compact} />
        </Hoverable>
      );
  }
  return <Deemphasized>n/a</Deemphasized>;
};
