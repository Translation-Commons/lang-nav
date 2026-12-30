import { useMemo } from 'react';

import { useDataContext } from '@features/data/context/useDataContext';
import { PageParamsContextState } from '@features/params/PageParamsContext';
import { DIGITAL_SUPPORT_MAX, POPULATION_MAX } from '@features/params/Profiles';
import usePageParams from '@features/params/usePageParams';

import {
  getEndangermentLabel,
  getLanguageISOStatusLabel,
} from '@entities/language/vitality/VitalityStrings';
import { EntityData, EntityType } from '@entities/types/EntityTypes';
import { getCoverageLevelName } from '@entities/ui/CLDRCoverageLevels';

import enforceExhaustiveSwitch from '@shared/lib/enforceExhaustiveness';
import { joinOxfordComma } from '@shared/lib/stringUtils';

import { getModalityLabel } from '@strings/LanguageModalityStrings';
import { getLanguageScopeLabel } from '@strings/LanguageScopeStrings';
import { getLanguageUseLabel } from '@strings/LanguageUseStrings';
import { getTerritoryScopeLabel } from '@strings/TerritoryScopeStrings';

import Field from '../fields/Field';
import { FilterField } from '../fields/FieldApplicability';

import { parseFilterEntityID } from './FilterEntityID';

export function useFilterLabels(): Record<FilterField, string> {
  const params = usePageParams();
  const { getEntity } = useDataContext();
  const filterLabels = useMemo(
    () => ({
      [Field.LanguageScope]: getLanguageScopesLabel(params),
      [Field.Modality]: getModalityFilterLabel(params),
      [Field.LanguageUse]: getLanguageUseFilterLabel(params),
      [Field.TerritoryScope]: getTerritoryScopesLabel(params),
      [Field.TerritoryList]: getTerritoryFilterLabel(params, getEntity),
      [Field.WritingSystem]: getWritingSystemFilterLabel(params, getEntity),
      [Field.LanguageList]: getLanguageFilterLabel(params, getEntity),
      [Field.LanguageFamily]: getLanguageFamilyFilterLabel(params, getEntity),
      [Field.SourceForLanguage]: getLanguageSourceFilterLabel(params),
      [Field.Population]: getPopulationFilterLabel(params),
      [Field.Organization]: getOrganizationFilterLabel(params, getEntity),
      [Field.ISOStatus]: getISOStatusFilterLabel(params),
      [Field.Endangerment]: getEndangermentFilterLabel(params),
      [Field.Name]: getNameFilterLabel(params),
      [Field.DigitalSupport]: getDigitalSupportFilterLabel(params),
      [Field.CLDRCoverage]: getCLDRCoverageFilterLabel(params),
      [Field.Selected]: getSelectedFilterLabel(params),
    }),
    [params, getEntity],
  );
  return filterLabels;
}

function getSelectedFilterLabel({ pinned }: PageParamsContextState): string {
  if (pinned.length === 0) return 'none selected';
  return `selected (${pinned.join(', ')})`;
}

function getModalityFilterLabel({ modalityFilter }: PageParamsContextState): string {
  if (modalityFilter.length === 0) return 'any medium';
  return joinOxfordComma(
    modalityFilter.map((m) => getModalityLabel(m) ?? 'medium'),
    'or',
  );
}

function getLanguageUseFilterLabel({ languageUses }: PageParamsContextState): string {
  if (languageUses.length === 0) return 'any language use';
  return joinOxfordComma(
    languageUses.map((u) => getLanguageUseLabel(u)),
    'or',
  );
}

function getLanguageScopesLabel({ languageScopes }: PageParamsContextState): string {
  if (languageScopes.length === 0) return 'any languoid';
  return joinOxfordComma(languageScopes.map(getLanguageScopeLabel), 'or');
}

function getTerritoryScopesLabel({ territoryScopes }: PageParamsContextState): string {
  if (territoryScopes.length === 0) return 'any territory';
  return joinOxfordComma(territoryScopes.map(getTerritoryScopeLabel), 'or');
}

function getTerritoryFilterLabel(
  { territoryFilter }: PageParamsContextState,
  getEntity: (id: string) => EntityData | undefined,
): string {
  if (!territoryFilter) return 'found in any territory';
  const { code, name } = parseFilterEntityID(territoryFilter, EntityType.Territory);
  if (name) return 'found in ' + name;
  if (code) {
    const ent = getEntity(code);
    if (ent) return `found in ${ent.nameDisplay}`;
    return `found in territory with code "${code}"`;
  }
  return `found in "${territoryFilter}*"`;
}

function getWritingSystemFilterLabel(
  { writingSystemFilter }: PageParamsContextState,
  getEntity: (id: string) => EntityData | undefined,
): string {
  if (!writingSystemFilter) return 'written in any script';
  const { code, name } = parseFilterEntityID(writingSystemFilter, EntityType.WritingSystem);
  if (name) return 'written in ' + name;
  if (code) {
    const ent = getEntity(code);
    if (ent) return `written in ${ent.nameDisplay}`;
    return `written in script with code "${code}"`;
  }
  return `written in "${writingSystemFilter}*"`;
}

function getLanguageFilterLabel(
  { languageFilter }: PageParamsContextState,
  getEntity: (id: string) => EntityData | undefined,
): string {
  if (!languageFilter) return 'any language';
  const { code, name } = parseFilterEntityID(languageFilter, EntityType.Language);
  if (name) return 'related to ' + name;
  if (code) {
    const ent = getEntity(code);
    if (ent) return `related to ${ent.nameDisplay}`;
    return `related to language with code "${code}"`;
  }
  return `related to language "${languageFilter}*"`;
}

function getLanguageFamilyFilterLabel(
  { languageFamilyFilter }: PageParamsContextState,
  getEntity: (id: string) => EntityData | undefined,
): string {
  if (!languageFamilyFilter) return 'any language family';
  const { code, name } = parseFilterEntityID(languageFamilyFilter, EntityType.Language);
  if (name) return 'related to ' + name;
  if (code) {
    const ent = getEntity(code);
    if (ent) return `related to ${ent.nameDisplay}`;
    return `related to language family with code "${code}"`;
  }
  return `related to language family "${languageFamilyFilter}*"`;
}

function getLanguageSourceFilterLabel({ languageSource }: PageParamsContextState): string {
  if (!languageSource) return 'any language list';
  return `in ${languageSource}`;
}

function getPopulationFilterLabel({
  populationMin,
  populationMax,
}: PageParamsContextState): string {
  const hasMin = populationMin != null && populationMin >= 0;
  const hasMax = populationMax != null && populationMax >= 0 && populationMax < POPULATION_MAX;
  if (!hasMin && !hasMax) return 'any population';
  if (!hasMin) return `with population ≤ ${populationMax.toLocaleString()}`;
  if (!hasMax) return `with population ≥ ${populationMin.toLocaleString()}`;
  return `with population ≥ ${populationMin.toLocaleString()} & ≤ ${populationMax.toLocaleString()}`;
}

function getDigitalSupportFilterLabel({
  digitalSupportMin,
  digitalSupportMax,
}: PageParamsContextState): string {
  const hasMin = digitalSupportMin != null && digitalSupportMin >= 0;
  const hasMax =
    digitalSupportMax != null && digitalSupportMax >= 0 && digitalSupportMax < DIGITAL_SUPPORT_MAX;
  if (!hasMin && !hasMax) return 'any digital support level';
  if (!hasMin) return `with digital support score ≤ ${digitalSupportMax.toLocaleString()}`;
  if (!hasMax) return `with digital support score ≥ ${digitalSupportMin.toLocaleString()}`;
  return `with digital support score ≥ ${digitalSupportMin.toLocaleString()} & ≤ ${digitalSupportMax.toLocaleString()}`;
}

function getOrganizationFilterLabel(
  { orgFilter }: PageParamsContextState,
  getEntity: (id: string) => EntityData | undefined,
): string {
  if (!orgFilter) return 'any organization';
  const ent = getEntity(orgFilter);
  if (ent) return `supported by ${ent.nameDisplay}`;
  return `in ${orgFilter}`;
}

function getISOStatusFilterLabel({ isoStatus }: PageParamsContextState): string {
  if (!isoStatus) return 'any ISO status';
  const statuses = isoStatus.map((s) => getLanguageISOStatusLabel(s));
  return `${joinOxfordComma(statuses)}`;
}

function getNameFilterLabel({ searchString, searchBy }: PageParamsContextState): string {
  if (!searchString) return 'any name';
  return `${searchBy} matching "${searchString}"`;
}

function getEndangermentFilterLabel({ endangermentFilter }: PageParamsContextState): string {
  if (!endangermentFilter?.length) return 'safe or endangered';
  return joinOxfordComma(endangermentFilter.map(getEndangermentLabel));
}

function getCLDRCoverageFilterLabel({ cldrCoverage }: PageParamsContextState): string {
  if (!cldrCoverage?.length) return 'any CLDR coverage level';
  return joinOxfordComma(cldrCoverage.map(getCoverageLevelName));
}

export function getFilterTitle(field: FilterField, entType?: EntityType): string {
  switch (field) {
    case Field.Modality:
      return 'Language Medium';
    case Field.LanguageUse:
      return 'Language Use';
    case Field.LanguageScope:
      return 'Language Level';
    case Field.TerritoryScope:
      return 'Territory Type';
    case Field.TerritoryList:
      return 'Found in...';
    case Field.WritingSystem:
      if (entType === EntityType.WritingSystem) return 'Originated from...';
      return 'Written in...';
    case Field.LanguageList:
      if (entType === EntityType.WritingSystem) return 'Is written for...';
      return 'Language';
    case Field.LanguageFamily:
      return 'Language Family';
    case Field.SourceForLanguage:
      return 'Language List';
    case Field.ISOStatus:
      return 'ISO Status';
    case Field.Population:
      if (entType === EntityType.WritingSystem) return 'Potential Population';
      return 'Population';
    case Field.Organization:
      if (entType === EntityType.Locale) return 'Census Organization';
      return 'Organization';
    case Field.Name:
      return 'Name';
    case Field.DigitalSupport:
      return 'Digital Support';
    case Field.Endangerment:
      return 'Endangerment (UNESCO)';
    case Field.CLDRCoverage:
      return 'CLDR Coverage';
    case Field.Selected:
      return 'Selected';
    default:
      enforceExhaustiveSwitch(field);
  }
}
