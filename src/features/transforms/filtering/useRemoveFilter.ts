import { PageParams } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';

import { LanguageSource } from '@entities/language/LanguageTypes';

import Field from '../fields/Field';

const useRemoveFilter = () => {
  const { updatePageParams } = usePageParams();
  const removeFilter = (field: Field) => {
    updatePageParams(getRemoveFilterParams(field));
  };

  return removeFilter;
};

function getRemoveFilterParams(field: Field): Partial<PageParams> {
  switch (field) {
    case Field.LanguageScope:
      return { languageScopes: [] };
    case Field.Modality:
      return { modalityFilter: [] };
    case Field.LanguageUse:
      return { languageUses: [] };
    case Field.TerritoryScope:
      return { territoryScopes: [] };
    case Field.Endangerment:
      return { endangermentFilter: [] };
    case Field.ISOStatus:
      return { isoStatus: [] };
    case Field.TerritoryList:
      return { territoryFilter: '' };
    case Field.WritingSystem:
      return { writingSystemFilter: '' };
    case Field.LanguageFamily:
      return { languageFamilyFilter: '' };
    case Field.LanguageList:
      return { languageFilter: '' };
    case Field.Name:
      return { searchString: '' };
    case Field.Organization:
      return { orgFilter: '' };
    case Field.Population:
      return { populationMax: undefined, populationMin: undefined };
    case Field.SourceForLanguage:
      return { languageSource: LanguageSource.Combined };
    case Field.DigitalSupport:
      return { digitalSupportMax: undefined, digitalSupportMin: undefined };
    case Field.CLDRCoverage:
      return { cldrCoverage: [] };
    case Field.Selected:
      return { pinned: [] };
    default:
      return {};
  }
}

export default useRemoveFilter;
