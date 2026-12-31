import { useMemo } from 'react';

import usePageParams from '@features/params/usePageParams';

import { EntityData } from '@entities/types/EntityTypes';

import Field from '../fields/Field';
import getSubstringFilterOnQuery from '../search/getSubstringFilterOnQuery';

import { FilterFunctionType } from './filter';
import {
  buildFilterByLanguage,
  buildFilterByLanguageFamily,
  buildFilterByOrganization,
  buildFilterByTerritory,
  buildFilterByWritingSystem,
} from './filterByConnections';
import {
  buildFilterByCLDRCoverage,
  buildFilterByEndangerment,
  buildFilterByISOStatus,
  buildFilterByLanguageScope,
  buildFilterByLanguageSource,
  buildFilterByLanguageUse,
  buildFilterByModality,
  buildFilterByTerritoryScope,
} from './filterByEnum';
import { buildFilterByDigitalSupport, buildFilterByPopulation } from './filterByRange';

/**
 * Common hook to get filter functions based on page params.
 *
 * Note this does not explicitly memoize the functions but react should be
 * automatically handle that. Explicit memoization caused callstack issues.
 */
function useFilters(): Record<Field, FilterFunctionType> {
  const {
    cldrCoverage,
    endangermentFilter,
    isoStatus,
    languageFilter,
    languageFamilyFilter,
    languageScopes,
    languageUses,
    languageSource,
    modalityFilter,
    populationMax,
    populationMin,
    digitalSupportMax,
    digitalSupportMin,
    orgFilter,
    pinned,
    searchBy,
    searchString,
    territoryFilter,
    territoryScopes,
    writingSystemFilter,
  } = usePageParams();

  const filterByName = useMemo(
    () => getSubstringFilterOnQuery(searchString, searchBy),
    [searchString, searchBy],
  );
  const filterBySelected = useMemo(() => (ent: EntityData) => pinned.includes(ent.ID), [pinned]);

  const filterByLanguageScope = useMemo(
    () => buildFilterByLanguageScope(languageScopes),
    [languageScopes],
  );
  const filterByTerritoryScope = useMemo(
    () => buildFilterByTerritoryScope(territoryScopes),
    [territoryScopes],
  );
  const filterByModality = useMemo(() => buildFilterByModality(modalityFilter), [modalityFilter]);
  const filterByTerritory = useMemo(
    () => buildFilterByTerritory(territoryFilter),
    [territoryFilter],
  );
  const filterByLanguage = useMemo(() => buildFilterByLanguage(languageFilter), [languageFilter]);
  const filterByLanguageFamily = useMemo(
    () => buildFilterByLanguageFamily(languageFamilyFilter),
    [languageFamilyFilter],
  );
  const filterByWritingSystem = useMemo(
    () => buildFilterByWritingSystem(writingSystemFilter),
    [writingSystemFilter],
  );
  const filterByLanguageSource = useMemo(
    () => buildFilterByLanguageSource(languageSource),
    [languageSource],
  );
  const filterByOrganization = useMemo(() => buildFilterByOrganization(orgFilter), [orgFilter]);
  const filterByLanguageUse = useMemo(() => buildFilterByLanguageUse(languageUses), [languageUses]);

  // Vitality
  const filterByEndangerment = useMemo(
    () => buildFilterByEndangerment(endangermentFilter),
    [endangermentFilter],
  );
  const filterByISOStatus = useMemo(() => buildFilterByISOStatus(isoStatus), [isoStatus]);
  const filterByCLDRCoverage = useMemo(
    () => buildFilterByCLDRCoverage(cldrCoverage),
    [cldrCoverage],
  );

  // Ranges
  const filterByPopulation = useMemo(
    () => buildFilterByPopulation(populationMin, populationMax),
    [populationMin, populationMax],
  );
  const filterByDigitalSupport = useMemo(
    () => buildFilterByDigitalSupport(digitalSupportMin, digitalSupportMax),
    [digitalSupportMin, digitalSupportMax],
  );

  const alwaysTrue = () => true;

  const filters: Record<Field, FilterFunctionType> = useMemo(
    () => ({
      [Field.Name]: filterByName,
      [Field.Selected]: filterBySelected,

      [Field.LanguageScope]: filterByLanguageScope,
      [Field.TerritoryScope]: filterByTerritoryScope,
      [Field.Modality]: filterByModality,
      [Field.LanguageUse]: filterByLanguageUse,

      // Vitality / Status
      [Field.Endangerment]: filterByEndangerment,
      [Field.ISOStatus]: filterByISOStatus,
      [Field.CLDRCoverage]: filterByCLDRCoverage,

      // Connections
      [Field.LanguageList]: filterByLanguage,
      [Field.LanguageFamily]: filterByLanguageFamily,
      [Field.WritingSystem]: filterByWritingSystem,
      [Field.TerritoryList]: filterByTerritory,
      [Field.SourceForLanguage]: filterByLanguageSource,
      [Field.Organization]: filterByOrganization,

      // Ranges
      [Field.Population]: filterByPopulation,
      [Field.DigitalSupport]: filterByDigitalSupport,

      // Filters not yet constructed
      [Field.LanguagePrimary]: alwaysTrue,
      [Field.TerritoryPrimary]: alwaysTrue,
      [Field.Region]: alwaysTrue,
      [Field.Platform]: alwaysTrue,
      [Field.OutputScript]: alwaysTrue,
      [Field.Variant]: alwaysTrue,
      [Field.SourceForPopulation]: alwaysTrue,

      [Field.None]: alwaysTrue,
      [Field.Code]: alwaysTrue,
      [Field.Endonym]: alwaysTrue,
      [Field.Description]: alwaysTrue,
      [Field.Characters]: alwaysTrue,
      [Field.UnicodeVersion]: alwaysTrue,
      [Field.BooksPublished]: alwaysTrue,
      [Field.SourceType]: alwaysTrue,
      [Field.WritingSystemScope]: alwaysTrue,
      [Field.VariantType]: alwaysTrue,
      [Field.VitalityMetascore]: alwaysTrue,
      [Field.HistoricPresence]: alwaysTrue,
      [Field.LanguageFormedHere]: alwaysTrue,
      [Field.Indigeneity]: alwaysTrue,
      [Field.GovernmentStatus]: alwaysTrue,
      [Field.ECRMLProtection]: alwaysTrue,

      [Field.CountOfLanguages]: alwaysTrue,
      [Field.CountOfKeyboards]: alwaysTrue,
      [Field.CountOfWritingSystems]: alwaysTrue,
      [Field.CountOfChildTerritories]: alwaysTrue,
      [Field.CountOfCountries]: alwaysTrue,
      [Field.CountOfCensuses]: alwaysTrue,
      [Field.CountOfVariants]: alwaysTrue,

      [Field.PopulationDirectlySourced]: alwaysTrue,
      [Field.PopulationSpeaking]: alwaysTrue,
      [Field.PopulationWriting]: alwaysTrue,
      [Field.PopulationOfDescendants]: alwaysTrue,
      [Field.PercentOfTerritoryPopulation]: alwaysTrue,
      [Field.PercentOfOverallLanguageSpeakers]: alwaysTrue,
      [Field.PopulationPercentInBiggestDescendantLanguage]: alwaysTrue,

      [Field.Coordinates]: alwaysTrue,
      [Field.Latitude]: alwaysTrue,
      [Field.Longitude]: alwaysTrue,
      [Field.Area]: alwaysTrue,
      [Field.Date]: alwaysTrue,
      [Field.Depth]: alwaysTrue,
      [Field.Literacy]: alwaysTrue,
    }),
    [
      filterByName,
      filterBySelected,
      filterByLanguageScope,
      filterByTerritoryScope,
      filterByModality,
      filterByLanguageUse,
      filterByTerritory,
      filterByLanguage,
      filterByLanguageFamily,
      filterByWritingSystem,
      filterByLanguageSource,
      filterByISOStatus,
      filterByPopulation,
      filterByEndangerment,
      filterByCLDRCoverage,
      filterByDigitalSupport,
    ],
  );

  return filters;
}

export default useFilters;
