import ReportID from '@widgets/reports/ReportID';

import { parseColumnVisibilityBinaries } from '@features/table/useColumnVisibility';
import { ColorGradient } from '@features/transforms/coloring/ColorTypes';
import Field from '@features/transforms/fields/Field';
import { SortBehavior } from '@features/transforms/sorting/SortTypes';

import { LanguageSource } from '@entities/language/LanguageTypes';
import LanguageUse from '@entities/language/usage/LanguageUse';
import { vitalityScoreToRiskStatus } from '@entities/language/vitality/LanguageVitalityComputation';
import { LanguageISOStatus } from '@entities/language/vitality/VitalityTypes';
import { LanguageModality } from '@entities/language/writing/LanguageModality';
import { CLDRCoverageLevel } from '@entities/types/CLDRTypes';
import { EntityType } from '@entities/types/EntityTypes';
import PopulationFocus from '@entities/types/PopulationFocus';

import enforceExhaustiveSwitch from '@shared/lib/enforceExhaustiveness';

import { parseLanguageScope } from '@strings/LanguageScopeStrings';
import { parseTerritoryScope } from '@strings/TerritoryScopeStrings';

import {
  PageParamKey,
  PageParams,
  SearchableField,
  SelectionBehavior,
  View,
} from './PageParamTypes';
import { ProfileType } from './Profiles';

// Helper function to parse numeric enum arrays from URL strings
function parseNumericEnumArray<T extends number>(
  value: string,
  enumObject: Record<string, unknown>,
): T[] {
  if (value === '[]') return [];
  const validValues = Object.values(enumObject).filter((v) => typeof v === 'number') as T[];
  return value
    .split(',')
    .filter(Boolean)
    .map((item) => parseInt(item, 10))
    .filter((item): item is T => validValues.includes(item as T));
}

/**
 * This function is important for parsing the URL parameters
 */
export function getParamsFromURL(urlParams: URLSearchParams): Partial<PageParams> {
  const params: Partial<PageParams> = {};
  urlParams.forEach((value, keyUntyped) => {
    // Handle replaced parameters
    switch (keyUntyped) {
      case 'cmpID':
        params.id = value;
        return;
    }

    const key = keyUntyped as PageParamKey;

    if (!Object.values(PageParamKey).includes(key)) return; // Ignore parameters with old names

    switch (key) {
      // Numeric values
      case PageParamKey.page:
        params.page = parseInt(value) || 1; // Default to 1 if parsing fails
        break;
      case PageParamKey.limit:
        params.limit = parseInt(value) || 10; // Default to 10 if parsing fails
        break;
      case PageParamKey.scaleFactor:
        params.scaleFactor = parseFloat(value) || 1;
        break;
      case PageParamKey.populationMin:
        params.populationMin = parseInt(value) >= -1 ? parseInt(value) : undefined;
        break;
      case PageParamKey.populationMax:
        params.populationMax = parseInt(value) >= 0 ? parseInt(value) : undefined;
        break;
      case PageParamKey.digitalSupportMin:
        params.digitalSupportMin = parseFloat(value) >= -1 ? parseFloat(value) : undefined;
        break;
      case PageParamKey.digitalSupportMax:
        params.digitalSupportMax = parseFloat(value) >= 0 ? parseFloat(value) : undefined;
        break;

      // Arrays
      case PageParamKey.languageScopes:
        if (value === '[]') params.languageScopes = [];
        else
          params.languageScopes = value
            .split(',')
            .map((s) => parseLanguageScope(s))
            .filter((s) => s != null);
        break;
      case PageParamKey.modalityFilter:
        params.modalityFilter = parseNumericEnumArray(value, LanguageModality);
        break;
      case PageParamKey.languageUses:
        params.languageUses = parseNumericEnumArray(value, LanguageUse);
        break;
      case PageParamKey.territoryScopes:
        if (value === '[]') params[key] = [];
        else
          params[key] = value
            .split(',')
            .map((s) => parseTerritoryScope(s))
            .filter((s) => s != null);
        break;
      case PageParamKey.isoStatus:
        params.isoStatus = parseNumericEnumArray(value, LanguageISOStatus);
        break;
      case PageParamKey.endangermentFilter:
        // The URL uses vitality scores (9 for safe to -1 for extinct), see getNewURLSearchParams
        params.endangermentFilter = value
          .split(',')
          .map((s) => vitalityScoreToRiskStatus(parseInt(s, 10)))
          .filter((s) => s != null);
        break;
      case PageParamKey.cldrCoverage:
        params.cldrCoverage = parseNumericEnumArray(value, CLDRCoverageLevel);
        break;

      // Object mapping (columns)
      case PageParamKey.columns:
        params.columns = parseColumnVisibilityBinaries(value);
        break;

      // Enum values
      case PageParamKey.entType:
        params.entType = value as EntityType;
        break;
      case PageParamKey.view:
        params.view = value as View;
        break;
      case PageParamKey.profile:
        params.profile = value as ProfileType;
        break;
      case PageParamKey.languageSource:
        params.languageSource = value as LanguageSource;
        break;
      case PageParamKey.sortBehavior:
        params.sortBehavior = value === '-1' ? SortBehavior.Reverse : SortBehavior.Normal;
        break;
      case PageParamKey.secondarySortBehavior:
        params.secondarySortBehavior = value === '-1' ? SortBehavior.Reverse : SortBehavior.Normal;
        break;
      case PageParamKey.selectionBehavior:
        params.selectionBehavior =
          parseNumericEnumArray(value, SelectionBehavior)[0] ?? SelectionBehavior.SortFirst;
        break;
      case PageParamKey.colorGradient:
        // Only if it is a valid gradient
        if (Object.values(ColorGradient).includes(parseInt(value))) {
          params.colorGradient = parseInt(value) as ColorGradient;
        }
        break;
      case PageParamKey.reportID:
        params.reportID = parseInt(value) as ReportID;
        break;
      case PageParamKey.populationFocus:
        params.populationFocus = value as PopulationFocus;
        break;

      // Fields
      case PageParamKey.searchBy:
        params.searchBy = value as SearchableField;
        break;
      case PageParamKey.sortBy:
        params.sortBy = value as Field;
        break;
      case PageParamKey.secondarySortBy:
        params.secondarySortBy = value as Field;
        break;
      case PageParamKey.colorBy:
        params.colorBy = value as Field;
        break;
      case PageParamKey.scaleBy:
        params.scaleBy = value as Field;
        break;
      case PageParamKey.fieldFocus:
        params.fieldFocus = value as Field;
        break;
      case PageParamKey.chartX:
        params.chartX = value as Field;
        break;
      case PageParamKey.chartY:
        params.chartY = value as Field;
        break;

      //These are string arrays
      case PageParamKey.pinned:
        params.pinned = value.split(',').filter(Boolean);
        break;

      // Freeform strings
      case PageParamKey.entID:
      case PageParamKey.id:
      case PageParamKey.searchString:
      case PageParamKey.languageFilter:
      case PageParamKey.languageFamilyFilter:
      case PageParamKey.territoryFilter:
      case PageParamKey.writingSystemFilter:
      case PageParamKey.orgFilter:
        params[key] = value; // Default to undefined if empty
        break;

      default:
        enforceExhaustiveSwitch(key);
    }
  });
  return params;
}
