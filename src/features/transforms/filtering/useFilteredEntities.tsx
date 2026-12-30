import { useCallback, useMemo, useState } from 'react';

import useEntities from '@features/data/context/useEntities';
import usePageParams from '@features/params/usePageParams';
import { useSortFunction } from '@features/transforms/sorting/sort';

import { EntityData } from '@entities/types/EntityTypes';

import Field from '../fields/Field';

import useAsyncFilterSort from './useAsyncFilterSort';
import useFilters from './useFilters';

const alwaysTrueFilter = () => true;

type UseFilteredEntitiesParams<T extends EntityData> = {
  // TODO use Fields to specify which filters should be used, not these generalized booleans
  useScope?: boolean;
  useSubstring?: boolean;
  useConnections?: boolean;
  useVitality?: boolean;
  usePopulation?: boolean;
  useLanguageSource?: boolean;
  inputEnts?: T[];
};

const useFilteredEntities = <T extends EntityData>({
  useScope = true,
  useSubstring = true,
  useConnections = true,
  useVitality = true,
  usePopulation = true,
  useLanguageSource = true,
  inputEnts,
}: UseFilteredEntitiesParams<T>): {
  filteredEntities: T[];
  allEntities: T[];
  isPending: boolean;
} => {
  const pageEntities = useEntities() as T[]; // Get all entities of the relevant type from context
  const [allEntities, setAllEntities] = useState<T[]>(inputEnts ?? pageEntities);
  // Keep allEntities stable if inputEnts or pageEntities change.
  useMemo(() => {
    setAllEntities((prev) => {
      const next = inputEnts ?? pageEntities;
      if (prev.length !== next.length || !prev.every((ent, idx) => ent.ID === next[idx].ID)) {
        return next;
      }
      return prev;
    });
  }, [inputEnts, pageEntities]);

  const { pinnedOnly } = usePageParams();
  const filters = useFilters();
  const filterByScope = useCallback(
    (ent: T) =>
      filters[Field.TerritoryScope](ent) &&
      filters[Field.LanguageScope](ent) &&
      filters[Field.Modality](ent) &&
      filters[Field.LanguageUse](ent),
    [filters],
  );
  const filterBySubstring = filters[Field.Name];
  const filterByConnections = useCallback(
    (ent: T) =>
      filters[Field.TerritoryList](ent) &&
      filters[Field.WritingSystem](ent) &&
      filters[Field.LanguageList](ent) &&
      filters[Field.LanguageFamily](ent) &&
      filters[Field.Organization](ent),
    [filters],
  );
  const filterByVitality = useCallback(
    (ent: T) => filters[Field.ISOStatus](ent) && filters[Field.Endangerment](ent),
    [filters],
  );
  const filterByPopulation = usePopulation ? filters.Population : alwaysTrueFilter;
  const filterByLanguageSource = useLanguageSource
    ? filters[Field.SourceForLanguage]
    : alwaysTrueFilter;
  const filterByDigitalSupport = filters[Field.DigitalSupport];
  const filterByCLDRCoverage = filters[Field.CLDRCoverage];
  const filterBySelection = filters[Field.Selected];

  const sortFunction = useSortFunction();

  const filterFunction = useCallback(
    (ent: T) =>
      (!useScope || filterByScope(ent)) &&
      (!useSubstring || filterBySubstring(ent)) &&
      (!useConnections || filterByConnections(ent)) &&
      (!useVitality || filterByVitality(ent)) &&
      filterByPopulation(ent) &&
      filterByLanguageSource(ent) &&
      filterByDigitalSupport(ent) &&
      filterByCLDRCoverage(ent),
    [
      filterByScope,
      filterBySubstring,
      filterByConnections,
      filterByVitality,
      filterByPopulation,
      filterByLanguageSource,
      filterByDigitalSupport,
      filterByCLDRCoverage,
      useScope,
      useSubstring,
      useConnections,
      useVitality,
    ],
  );

  const selectedEntities = useMemo(
    () => allEntities.filter(filterBySelection),
    [allEntities, filterBySelection],
  );
  const { items: filteredEntities, isPending } = useAsyncFilterSort({
    items: allEntities,
    predicate: filterFunction,
    compare: sortFunction,
  });

  const pinnedFirstThenSorted = useMemo(
    () =>
      pinnedOnly
        ? selectedEntities
        : [...selectedEntities, ...filteredEntities.filter((e) => !filterBySelection(e))],
    [filteredEntities, selectedEntities, sortFunction, pinnedOnly],
  );

  return { filteredEntities: pinnedFirstThenSorted, allEntities, isPending };
};

export default useFilteredEntities;
