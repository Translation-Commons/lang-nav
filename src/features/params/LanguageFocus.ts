import Field from '@features/transforms/fields/Field';

import { LanguageScope, LanguageSource } from '@entities/language/LanguageTypes';
import LanguageUse from '@entities/language/usage/LanguageUse';
import { UNESCOEndangerment } from '@entities/language/vitality/VitalityTypes';
import { CLDRCoverageLevel } from '@entities/types/CLDRTypes';
import PopulationFocus from '@entities/types/PopulationFocus';

import enforceExhaustiveSwitch from '@shared/lib/enforceExhaustiveness';

import { PageParams } from './PageParamTypes';

export enum LanguageFocus {
  Everyday = 'Everyday Languages',
  Formal = 'Formal Languages',
  DigitizedLanguages = 'Digital-Ready Languages',
  AtRiskLanguages = 'At-Risk Languages',

  AllLanguages = 'All Languages',
  AllLanguoids = 'All Languages, Families, and Dialects',
  Dialects = 'Dialects',
}

export function getParamsForLanguageFocus(focus: LanguageFocus): Partial<PageParams> {
  switch (focus) {
    case LanguageFocus.Everyday:
      return {
        languageScopes: [LanguageScope.Language],
        languageSource: LanguageSource.Combined,
        languageUses: [
          LanguageUse.Standard,
          LanguageUse.Institutional,
          LanguageUse.Vernacular,
          LanguageUse.Undetermined,
        ],
        populationFocus: PopulationFocus.Speaking,
      };
    case LanguageFocus.Formal:
      return {
        languageScopes: [LanguageScope.Macrolanguage, LanguageScope.Language],
        languageSource: LanguageSource.ISO,
        languageUses: [LanguageUse.Standard, LanguageUse.Institutional, LanguageUse.Liturgical],
        populationFocus: PopulationFocus.Writing,
      };
    case LanguageFocus.DigitizedLanguages:
      return {
        languageScopes: [LanguageScope.Macrolanguage, LanguageScope.Language],
        languageSource: LanguageSource.CLDR,
        populationFocus: PopulationFocus.Writing,
        cldrCoverage: [
          CLDRCoverageLevel.Modern,
          CLDRCoverageLevel.Moderate,
          CLDRCoverageLevel.Basic,
        ],
        fieldFocus: Field.CLDRCoverage,
      };
    case LanguageFocus.AtRiskLanguages:
      return {
        languageScopes: [LanguageScope.Language],
        languageUses: [],
        endangermentFilter: [
          UNESCOEndangerment.Vulnerable,
          UNESCOEndangerment.DefinitelyEndangered,
          UNESCOEndangerment.SeverelyEndangered,
          UNESCOEndangerment.CriticallyEndangered,
        ],
        fieldFocus: Field.Endangerment,
      };
    case LanguageFocus.AllLanguages:
      return {
        languageUses: [],
        languageScopes: [LanguageScope.Macrolanguage, LanguageScope.Language],
        languageSource: LanguageSource.Combined,
        cldrCoverage: [],
        endangermentFilter: [],
        populationFocus: PopulationFocus.Overall,
      };
    case LanguageFocus.AllLanguoids:
      return {
        languageScopes: [],
        languageSource: LanguageSource.Combined,
        populationFocus: PopulationFocus.Overall,
      };
    case LanguageFocus.Dialects:
      return {
        languageScopes: [LanguageScope.Dialect],
        populationFocus: PopulationFocus.Speaking,
      };
    default:
      enforceExhaustiveSwitch(focus);
  }
}
