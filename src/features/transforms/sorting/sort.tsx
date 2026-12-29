import { useCallback, useMemo } from 'react';

import usePageParams from '@features/params/usePageParams';

import { getEntityPopulation } from '@entities/lib/getEntityPopulation';
import { EntityData } from '@entities/types/EntityTypes';

import enforceExhaustiveSwitch from '@shared/lib/enforceExhaustiveness';

import Field from '../fields/Field';
import getField from '../fields/getField';

import { SortBehavior, SortDirection } from './SortTypes';

export type SortByFunctionType = (a: EntityData, b: EntityData) => number;

export function useSortFunction(): SortByFunctionType {
  const { sortBy, secondarySortBy, sortBehavior, secondarySortBehavior, pinned } = usePageParams();
  const pinnedOrder = useMemo(() => {
    const map = new Map<string, number>();
    pinned.forEach((id, index) => map.set(id, index));
    return map;
  }, [pinned]);
  const sortFunction = useMemo(
    () =>
      getSortFunctionParameterized(sortBy, sortBehavior, secondarySortBy, secondarySortBehavior),
    [sortBy, sortBehavior, secondarySortBy, secondarySortBehavior],
  );

  // Array.sort is synchronous and cannot be interrupted. Use a stable merge
  // sort that yields between merge chunks instead.
  const compare = useCallback(
    (a: EntityData, b: EntityData) => {
      const aIndex = pinnedOrder.get(a.ID);
      const bIndex = pinnedOrder.get(b.ID);
      const aPinned = aIndex != null;
      const bPinned = bIndex != null;
      // Pinned entities always come first, in the order they were pinned, so they
      // reliably stay at the top (and on the first page) across refreshes.
      if (aPinned && bPinned) return aIndex - bIndex;
      if (aPinned !== bPinned) return aPinned ? -1 : 1;
      return sortFunction(a, b);
    },
    [pinnedOrder, sortFunction],
  );

  return compare;
}

export function getSortFunctionParameterized(
  sortBy: Field,
  sortBehavior: SortBehavior = SortBehavior.Normal,
  secondarySortBy?: Field,
  secondarySortBehavior: SortBehavior = SortBehavior.Normal,
): SortByFunctionType {
  const direction = getNormalSortDirection(sortBy) * sortBehavior;
  const secondaryDirection =
    secondarySortBy != null && secondarySortBy !== Field.None
      ? getNormalSortDirection(secondarySortBy) * secondarySortBehavior
      : null;

  const effectiveSecondary: Field | null =
    secondarySortBy != null && secondarySortBy !== Field.None && secondarySortBy !== sortBy
      ? secondarySortBy
      : null;

  return (a: EntityData, b: EntityData) => {
    const compareSecondary = (): number => {
      if (secondaryDirection == null || effectiveSecondary == null) return 0;
      const aSecondary = getField(a, effectiveSecondary);
      const bSecondary = getField(b, effectiveSecondary);
      if (aSecondary == null) return bSecondary == null ? 0 : 1;
      if (bSecondary == null) return -1;
      if (aSecondary > bSecondary) return secondaryDirection;
      if (bSecondary > aSecondary) return -secondaryDirection;
      return 0;
    };

    const aField = getField(a, sortBy);
    const bField = getField(b, sortBy);
    // If both primary fields are missing, fall back to the secondary sort if available
    if (aField == null && bField == null) {
      return compareSecondary();
    }

    // If only one primary field is missing, keep the previous behavior: nulls last
    if (aField == null) return 1;
    if (bField == null) return -1; // puts last regardless of ascending/descending

    if (aField > bField) return direction;
    if (bField > aField) return -direction;
    // Tie on primary: break by secondary sort if configured and different from primary
    return compareSecondary();
  };
}

export function getNormalSortDirection(sortBy: Field): SortDirection {
  if (sortBy == null) return SortDirection.Ascending; // default to ascending if no sortBy

  switch (sortBy) {
    case Field.None:
    case Field.Name:
    case Field.Endonym:
    case Field.Code:
    case Field.Description:
    case Field.Modality:
    case Field.VariantType:
    case Field.LanguagePrimary:
    case Field.LanguageList:
    case Field.LanguageFamily:
    case Field.WritingSystem:
    case Field.OutputScript:
    case Field.TerritoryPrimary:
    case Field.TerritoryList:
    case Field.Region:
    case Field.Variant:
    case Field.Platform:
    case Field.Organization:
    case Field.SourceForLanguage:
    case Field.SourceForPopulation:
    case Field.Coordinates:
    case Field.Longitude:
    case Field.Latitude:
    case Field.Depth:
    case Field.Characters:
    case Field.UnicodeVersion:
      return SortDirection.Ascending; // A to Z, min to max
    case Field.Date:
    case Field.Population:
    case Field.PopulationDirectlySourced:
    case Field.PopulationSpeaking:
    case Field.PopulationWriting:
    case Field.PopulationOfDescendants:
    case Field.PopulationPercentInBiggestDescendantLanguage:
    case Field.PercentOfTerritoryPopulation:
    case Field.PercentOfOverallLanguageSpeakers:
    case Field.Literacy:
    case Field.CountOfLanguages:
    case Field.CountOfKeyboards:
    case Field.CountOfWritingSystems:
    case Field.CountOfCountries:
    case Field.CountOfChildTerritories:
    case Field.CountOfCensuses:
    case Field.CountOfVariants:
    case Field.LanguageUse:
    case Field.VitalityMetascore:
    case Field.ISOStatus:
    case Field.Endangerment:
    case Field.Area:
    case Field.LanguageScope:
    case Field.WritingSystemScope:
    case Field.TerritoryScope:
    case Field.SourceType:
    case Field.DigitalSupport:
    case Field.CLDRCoverage:
    case Field.Indigeneity:
    case Field.GovernmentStatus:
    case Field.ECRMLProtection:
    case Field.LanguageFormedHere:
    case Field.HistoricPresence:
    case Field.BooksPublished:
    case Field.Selected:
      return SortDirection.Descending; // High to Low, most recent to least
    default:
      enforceExhaustiveSwitch(sortBy);
  }
}

export function sortByPopulation(a: EntityData, b: EntityData): number {
  const aPopulation = getEntityPopulation(a);
  const bPopulation = getEntityPopulation(b);
  if (aPopulation == null) return bPopulation == null ? 0 : 1;
  if (bPopulation == null) return -1;
  if (aPopulation > bPopulation) return -1;
  if (bPopulation > aPopulation) return 1;
  return 0;
}
