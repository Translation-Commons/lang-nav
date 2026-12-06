import { PageParams } from '@features/params/PageParamTypes';
import { POPULATION_MAX } from '@features/params/Profiles';

// Some containers showing results may respond to page params -- but it may not be good to propagate the full set of filters.
// For example, the page is limited to individual languages but we want to show the dialects of that language -- so we
// do not want to re-use the individual language filter which would exclude the dialects.
export const BLANK_FILTER_PARAMS: Partial<PageParams> = {
  cldrCoverage: [],
  isoStatus: [],
  languageFilter: '',
  languageFamilyFilter: '',
  languageScopes: [],
  languageUses: [],
  //   languageSource: LanguageSource; // Allowed to propagate
  modalityFilter: [],
  orgFilter: '',
  populationMax: POPULATION_MAX,
  populationMin: -1,
  searchString: '',
  territoryFilter: '',
  territoryScopes: [],
  writingSystemFilter: '',
};
