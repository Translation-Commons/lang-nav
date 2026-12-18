import { useEffect, useMemo, useState } from 'react';

import LoadingStage from '@features/data/context/LoadingStage';
import { useDataContext } from '@features/data/context/useDataContext';
import useEntities from '@features/data/context/useEntities';
import useFilteredEntities from '@features/transforms/filtering/useFilteredEntities';

import { LanguageData } from '@entities/language/LanguageTypes';
import { EntityType } from '@entities/types/EntityTypes';

import { FadingLanguage, getFadingLanguages } from './fallingSilentData';

type FadingLanguages = {
  /** The rated languages that pass the page's filters. */
  langs: FadingLanguage[];
  /** Every rated language, for the filter popover's counts. */
  ratedLanguages: LanguageData[];
  isLoading: boolean;
};

export function useFadingLanguages(): FadingLanguages {
  const { loadingStage } = useDataContext();
  const languages = useEntities(EntityType.Language) as LanguageData[];
  const isLoaded = loadingStage >= LoadingStage.AlgorithmsFinished;
  // Populations and links are filled in place while loading, so take a fresh copy each time
  // loading finishes.
  const [snapshot, setSnapshot] = useState<LanguageData[] | null>(null);
  useEffect(() => {
    if (isLoaded) setSnapshot([...languages]);
  }, [languages, isLoaded]);

  const rated = useMemo(() => getFadingLanguages(snapshot ?? []), [snapshot]);
  const ratedLanguages = useMemo(() => rated.map((l) => l.lang), [rated]);
  const { filteredEntities, isPending } = useFilteredEntities<LanguageData>({
    inputEnts: ratedLanguages,
  });
  const langs = useMemo(() => {
    const kept = new Set(filteredEntities);
    return rated.filter((l) => kept.has(l.lang));
  }, [rated, filteredEntities]);

  return { langs, ratedLanguages, isLoading: snapshot == null || isPending };
}
