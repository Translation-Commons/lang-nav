import ReportID from '@widgets/reports/ReportID';

import { ColorGradient } from '@features/transforms/coloring/ColorTypes';
import Field from '@features/transforms/fields/Field';
import { SortBehavior } from '@features/transforms/sorting/SortTypes';

import { LanguageScope, LanguageSource } from '@entities/language/LanguageTypes';
import LanguageUse from '@entities/language/usage/LanguageUse';
import { LanguageISOStatus, RiskStatus } from '@entities/language/vitality/VitalityTypes';
import { LanguageModality } from '@entities/language/writing/LanguageModality';
import { TerritoryScope } from '@entities/territory/TerritoryTypes';
import { CLDRCoverageLevel } from '@entities/types/CLDRTypes';
import { EntityType } from '@entities/types/EntityTypes';
import PopulationFocus from '@entities/types/PopulationFocus';

import { ProfileType } from './Profiles';

export enum View {
  CardList = 'Cards',
  Table = 'Table',
  Compare = 'Compare',
  Hierarchy = 'Hierarchy',
  Map = 'Map',
  Chart = 'Chart',
  Reports = 'Reports',
}

export enum SearchableField {
  CodeOrNameAny = 'Code or Name',

  Code = 'Code',
  CodeISO = 'ISO Code',
  CodeGlottolog = 'Glottolog Code',

  NameAny = 'Any Name',
  NameEndonym = 'Endonym',
  NameDisplay = 'English Name', // Current name
  NameISO = 'ISO Name',
  NameCLDR = 'CLDR Name',
  NameGlottolog = 'Glottolog Name',
}

export enum SelectionBehavior {
  // No 0 to avoid falsy values
  OnlyAnnotations = 1, // No filtering or sorting
  SortFirst = 2, // Sort selected first
  FilterOnly = 3, // Filter to only selected
  FilterOut = 4, // Exclude selected items
}

export type TableIDToBinarizedColumnVisibility = { [key: number]: bigint };

export enum PageParamKey {
  chartX = 'chartX',
  chartY = 'chartY',
  cldrCoverage = 'cldrCoverage',
  // cmpID = 'cmpID', now 'id'
  colorBy = 'colorBy',
  colorGradient = 'colorGradient',
  columns = 'columns',
  digitalSupportMax = 'digitalSupportMax',
  digitalSupportMin = 'digitalSupportMin',
  endangermentFilter = 'endangermentFilter',
  entID = 'entID',
  entType = 'entType',
  fieldFocus = 'fieldFocus',
  id = 'id', // The entity focus of the page
  isoStatus = 'isoStatus',
  languageFamilyFilter = 'languageFamilyFilter',
  languageFilter = 'languageFilter',
  languageScopes = 'languageScopes',
  languageSource = 'languageSource',
  languageUses = 'languageUses',
  limit = 'limit',
  modalityFilter = 'modalityFilter',
  orgFilter = 'orgFilter',
  page = 'page',
  pinned = 'pinned',
  populationFocus = 'populationFocus',
  populationMax = 'populationMax',
  populationMin = 'populationMin',
  profile = 'profile',
  reportID = 'reportID',
  scaleBy = 'scaleBy',
  scaleFactor = 'scaleFactor',
  searchBy = 'searchBy',
  searchString = 'searchString',
  secondarySortBy = 'secondarySortBy',
  secondarySortBehavior = 'secondarySortBehavior',
  selectionBehavior = 'selectionBehavior',
  sortBehavior = 'sortBehavior',
  sortBy = 'sortBy',
  territoryFilter = 'territoryFilter',
  territoryScopes = 'territoryScopes',
  view = 'view',
  writingSystemFilter = 'writingSystemFilter',
}

export type PageParams = {
  id: string; // For page focus, esp. in details
  entID?: string; // For popouts

  columns: TableIDToBinarizedColumnVisibility;
  limit: number; // < 1 means show all
  entType: EntityType;
  page: number; // 1 indexed
  pinned: string[];
  populationFocus: PopulationFocus;
  profile: ProfileType;
  reportID: ReportID;
  searchBy: SearchableField;
  searchString: string;
  view: View;

  // Filters
  cldrCoverage: CLDRCoverageLevel[];
  isoStatus: LanguageISOStatus[];
  languageFilter: string;
  languageFamilyFilter: string;
  languageScopes: LanguageScope[];
  languageSource: LanguageSource;
  modalityFilter: LanguageModality[];
  languageUses: LanguageUse[];
  endangermentFilter: RiskStatus[];
  orgFilter: string;
  populationMax: number;
  populationMin: number;
  digitalSupportMin: number;
  digitalSupportMax: number;
  territoryFilter: string;
  territoryScopes: TerritoryScope[];
  writingSystemFilter: string;
  selectionBehavior: SelectionBehavior;

  // Field Displays
  sortBy: Field;
  secondarySortBy: Field;
  sortBehavior: SortBehavior;
  secondarySortBehavior: SortBehavior;
  colorBy: Field;
  colorGradient: ColorGradient;
  scaleBy: Field;
  scaleFactor: number;
  fieldFocus: Field; // To see data but not necessarily sort or color by it
  chartX: Field;
  chartY: Field;
};
