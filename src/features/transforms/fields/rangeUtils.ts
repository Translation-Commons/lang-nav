import { LanguageScope } from '@entities/language/LanguageTypes';
import LanguageUse from '@entities/language/usage/LanguageUse';
import { VITALITY_SCORE_BY_RISK_STATUS } from '@entities/language/vitality/LanguageVitalityComputation';
import { LanguageISOStatus, RiskStatus } from '@entities/language/vitality/VitalityTypes';
import { LanguageModality } from '@entities/language/writing/LanguageModality';
import { TerritoryScope } from '@entities/territory/TerritoryTypes';
import { CLDRCoverageLevel } from '@entities/types/CLDRTypes';
import { EntityData } from '@entities/types/EntityTypes';

import enforceExhaustiveSwitch from '@shared/lib/enforceExhaustiveness';
import { maxOf, minOf } from '@shared/lib/setUtils';
import { convertAlphaToNumber } from '@shared/lib/stringUtils';

import Field from './Field';
import getField from './getField';

export function getMinimumValue(ents: EntityData[], field?: Field, populationMin?: number): number {
  if (field == null) return 0; // default min for when no field is selected
  switch (field) {
    case Field.Date:
      return minOf(ents, (ent) => (getField(ent, field) as number) || 0) || 0;
    case Field.Longitude:
      return -180;
    case Field.Latitude:
      return -90;
    case Field.Modality:
      return LanguageModality.Written;
    case Field.LanguageUse:
      return LanguageUse.Undetermined;
    case Field.ISOStatus:
    case Field.LanguageFormedHere:
    case Field.HistoricPresence:
    case Field.Endangerment:
      return -1; // -1 is undefined
    case Field.Population:
      return populationMin ?? -1;
    case Field.PopulationDirectlySourced:
    case Field.PopulationSpeaking:
    case Field.PopulationWriting:
    case Field.PopulationOfDescendants:
    case Field.PopulationPercentInBiggestDescendantLanguage:
    case Field.PercentOfOverallLanguageSpeakers:
    case Field.PercentOfTerritoryPopulation:
    case Field.Literacy:
    case Field.VitalityMetascore:
    case Field.CountOfLanguages:
    case Field.CountOfKeyboards:
    case Field.CountOfWritingSystems:
    case Field.CountOfCountries:
    case Field.CountOfChildTerritories:
    case Field.CountOfCensuses:
    case Field.CountOfVariants:
    case Field.Area:
    case Field.Depth:
    case Field.None:
    case Field.BooksPublished:
    case Field.Selected:
      return 0;
    case Field.UnicodeVersion:
      return 1.1;
    case Field.LanguageScope:
      return LanguageScope.SpecialCode;
    case Field.TerritoryScope:
      return TerritoryScope.Dependency;
    case Field.Name:
    case Field.Endonym:
    case Field.Code:
    case Field.LanguagePrimary:
    case Field.LanguageList:
    case Field.LanguageFamily:
    case Field.WritingSystem:
    case Field.TerritoryPrimary:
    case Field.TerritoryList:
    case Field.Region:
    case Field.Platform:
    case Field.Organization:
    case Field.OutputScript:
    case Field.Variant:
    case Field.SourceForLanguage:
    case Field.SourceForPopulation:
    case Field.Description:
    case Field.Characters:
      return convertAlphaToNumber(''); // 0

    // Not yet defined on a continuous scale
    case Field.WritingSystemScope:
    case Field.Indigeneity:
    case Field.DigitalSupport:
    case Field.GovernmentStatus:
    case Field.ECRMLProtection:
    case Field.SourceType:
    case Field.CLDRCoverage:
    case Field.Coordinates:
    case Field.VariantType:
      return 0;
    default:
      enforceExhaustiveSwitch(field);
  }
}

export function getMaximumValue(ents: EntityData[], field?: Field): number {
  if (field == null) return 1; // default max for when no field is selected
  switch (field) {
    case Field.None:
    case Field.Selected:
    case Field.LanguageFormedHere:
    case Field.HistoricPresence:
      return 1;
    case Field.DigitalSupport:
      return 10;
    case Field.Modality:
      return LanguageModality.Sign;
    case Field.LanguageUse:
      return LanguageUse.Standard;
    case Field.CLDRCoverage:
      return CLDRCoverageLevel.Modern;
    case Field.VitalityMetascore:
    case Field.ISOStatus:
      return LanguageISOStatus.Living; // 9;
    case Field.Endangerment:
      return VITALITY_SCORE_BY_RISK_STATUS[RiskStatus.Safe]; // 9
    case Field.LanguageScope:
      return LanguageScope.BroadGrouping; // Larger value = broader scope
    case Field.Latitude:
      return 90;
    case Field.PercentOfOverallLanguageSpeakers:
    case Field.PercentOfTerritoryPopulation:
    case Field.Literacy:
      return 100;
    case Field.Longitude:
      return 180;
    case Field.Date:
      return new Date().getTime(); // Today
    case Field.TerritoryScope:
      // return Not doing "World" as max since its not always shown and can throw off the color scaling
      return maxOf(ents, (ent) => (getField(ent, field) as number) || 0) || 0;
    case Field.CountOfLanguages:
    case Field.CountOfKeyboards:
    case Field.CountOfWritingSystems:
    case Field.CountOfCountries:
    case Field.CountOfChildTerritories:
    case Field.CountOfCensuses:
    case Field.CountOfVariants:
    case Field.Population:
    case Field.PopulationDirectlySourced:
    case Field.PopulationSpeaking:
    case Field.PopulationWriting:
    case Field.PopulationOfDescendants:
    case Field.PopulationPercentInBiggestDescendantLanguage:
    case Field.Area:
    case Field.Depth:
    case Field.UnicodeVersion:
    case Field.BooksPublished:
      return maxOf(ents, (ent) => (getField(ent, field) as number) || 0) || 0;
    case Field.Name:
    case Field.Endonym:
    case Field.Code:
    case Field.LanguagePrimary:
    case Field.LanguageList:
    case Field.LanguageFamily:
    case Field.WritingSystem:
    case Field.TerritoryPrimary:
    case Field.TerritoryList:
    case Field.Region:
    case Field.Platform:
    case Field.Organization:
    case Field.OutputScript:
    case Field.Variant:
    case Field.SourceForLanguage:
    case Field.SourceForPopulation:
    case Field.Description:
    case Field.Characters:
      return convertAlphaToNumber('ZZZZZZZZZZ');

    // Not yet defined on a continuous scale
    case Field.WritingSystemScope:
    case Field.Indigeneity:
    case Field.GovernmentStatus:
    case Field.ECRMLProtection:
    case Field.SourceType:
    case Field.Coordinates:
    case Field.VariantType:
      return 0;
    default:
      enforceExhaustiveSwitch(field);
  }
}
