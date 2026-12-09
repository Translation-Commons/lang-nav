import { LanguageScope, LanguageSource } from '@entities/language/LanguageTypes';
import LanguageUse from '@entities/language/usage/LanguageUse';
import { LanguageISOStatus, UNESCOEndangerment } from '@entities/language/vitality/VitalityTypes';
import { LanguageModality } from '@entities/language/writing/LanguageModality';
import { TerritoryScope } from '@entities/territory/TerritoryTypes';
import { CLDRCoverageLevel } from '@entities/types/CLDRTypes';
import { EntityData, EntityType } from '@entities/types/EntityTypes';
import { getCLDRCoverageLevel } from '@entities/ui/CLDRCoverageLevels';

import { getLanguageForEntity, getTerritoryForEntity } from '../fields/getEntityConnection';

import { FilterFunctionType } from './filter';

export function buildFilterByLanguageScope(languageScopes: LanguageScope[]): FilterFunctionType {
  if (languageScopes.length === 0) return () => true;

  return (ent: EntityData): boolean => {
    const language = getLanguageForEntity(ent);
    return !language || languageScopes.includes(language?.scope ?? LanguageScope.SpecialCode);
  };
}

export function buildFilterByModality(modalityFilter: LanguageModality[]): FilterFunctionType {
  if (modalityFilter.length === 0) return () => true;

  return (ent: EntityData): boolean => {
    const language = getLanguageForEntity(ent);
    return !language || (language.modality != null && modalityFilter.includes(language.modality));
  };
}

export function buildFilterByLanguageUse(languageUses: LanguageUse[]): FilterFunctionType {
  if (languageUses.length === 0) return () => true;

  return (ent: EntityData): boolean => {
    const language = getLanguageForEntity(ent);
    return !language || languageUses.includes(language?.primaryUse ?? LanguageUse.Undetermined);
  };
}

export function buildFilterByTerritoryScope(territoryScopes: TerritoryScope[]): FilterFunctionType {
  if (territoryScopes.length === 0) return () => true;

  return (ent: EntityData): boolean => {
    const territory = getTerritoryForEntity(ent);
    if (!territory) return true;
    return territoryScopes.includes(territory.scope);
  };
}

export function buildFilterByISOStatus(isoStatuses: LanguageISOStatus[]): FilterFunctionType {
  if (isoStatuses.length === 0) return () => true;

  return (ent: EntityData): boolean => {
    const language = getLanguageForEntity(ent);
    if (!language) return true;
    return language.vitality?.iso != null && isoStatuses.includes(language.vitality.iso);
  };
}

export function buildFilterByCLDRCoverage(cldrLevels: CLDRCoverageLevel[]): FilterFunctionType {
  if (cldrLevels.length === 0) return () => true;

  return (ent: EntityData): boolean => {
    if (ent.type !== EntityType.Language && ent.type !== EntityType.Locale) return true;
    return cldrLevels.includes(getCLDRCoverageLevel(ent));
  };
}

export function buildFilterByEndangerment(
  endangermentFilter: UNESCOEndangerment[],
): FilterFunctionType {
  if (endangermentFilter.length === 0) return () => true;

  return (ent: EntityData): boolean => {
    const language = getLanguageForEntity(ent);
    if (!language) return true;
    return (
      language.vitality?.unesco != null && endangermentFilter.includes(language.vitality.unesco)
    );
  };
}

export function buildFilterByLanguageSource(languageSource: LanguageSource): FilterFunctionType {
  if (!languageSource || languageSource === LanguageSource.Combined) return () => true;

  return (ent: EntityData): boolean => {
    const language = getLanguageForEntity(ent);
    if (!language) return true;
    const sources = getLanguageSourcesForEntity(ent);
    return sources.includes(languageSource);
  };
}

export function getLanguageSourcesForEntity(ent: EntityData): LanguageSource[] {
  const language = getLanguageForEntity(ent);
  if (!language) return [];

  const sources: LanguageSource[] = [];
  if (language.ISO.code != null && language.ISO.retirementReason == null) {
    sources.push(LanguageSource.ISO);
  }
  if (language.CLDR.code != null && language.CLDR.dataProvider == null)
    sources.push(LanguageSource.CLDR);
  if (language.Glottolog.code != null) sources.push(LanguageSource.Glottolog);
  return sources;
}
