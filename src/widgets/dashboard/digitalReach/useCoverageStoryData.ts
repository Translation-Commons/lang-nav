import { useEffect, useMemo, useState } from 'react';

import LoadingStage from '@features/data/context/LoadingStage';
import { useDataContext } from '@features/data/context/useDataContext';
import useEntities from '@features/data/context/useEntities';
import useFilteredEntities from '@features/transforms/filtering/useFilteredEntities';

import { LanguageData } from '@entities/language/LanguageTypes';
import { EntityType } from '@entities/types/EntityTypes';

import { computeCoverageData, CoverageData } from './coverageData';
import { getCoverageLanguages } from './coverageLanguages';

type CoverageStoryData = {
  data: CoverageData;
  coverageLanguages: LanguageData[];
  isLoading: boolean;
};

export function useCoverageStoryData(): CoverageStoryData {
  const { loadingStage } = useDataContext();
  const languages = useEntities(EntityType.Language) as LanguageData[];
  const isLoaded = loadingStage >= LoadingStage.AlgorithmsFinished;
  // Populations are filled in place while loading, so take a fresh copy each time loading
  // finishes. Keep showing the last copy while a data source change reloads.
  const [snapshot, setSnapshot] = useState<LanguageData[] | null>(null);
  useEffect(() => {
    if (isLoaded) setSnapshot([...languages]);
  }, [languages, isLoaded]);

  // Picked before filters, so filters can't change which languages are counted or who
  // inherits a macrolanguage's support.
  const coverage = useMemo(() => getCoverageLanguages(snapshot ?? []), [snapshot]);
  const { filteredEntities, isPending } = useFilteredEntities<LanguageData>({
    inputEnts: coverage.langs,
  });
  const data = useMemo(
    () => computeCoverageData(filteredEntities, coverage),
    [filteredEntities, coverage],
  );

  return { data, coverageLanguages: coverage.langs, isLoading: snapshot == null || isPending };
}
