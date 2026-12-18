import type { MapThemeColors } from '@features/map/maplibre/style/useMapThemeColors';

import type { LanguageData } from '@entities/language/LanguageTypes';
import type { LocaleData } from '@entities/locale/LocaleTypes';
import { TerritoryData, TerritoryScope } from '@entities/territory/TerritoryTypes';
import { EntityType } from '@entities/types/EntityTypes';

type PlaceFields = {
  latitude?: number;
  longitude?: number;
  landArea?: number;
  scope?: TerritoryScope;
};

export function makeTerritory(ID: string, fields: PlaceFields = {}): TerritoryData {
  return {
    type: EntityType.Territory,
    ID,
    codeDisplay: ID,
    nameDisplay: `Territory ${ID}`,
    names: [`Territory ${ID}`],
    scope: TerritoryScope.Country,
    pop: { overall: 0 },
    ...fields,
  } as TerritoryData;
}

export function makeLocale(ID: string, territory?: TerritoryData): LocaleData {
  return {
    type: EntityType.Locale,
    ID,
    nameDisplay: ID,
    territory,
    pop: { speaking: { adjusted: 0 }, writing: { adjusted: 0 } },
  } as LocaleData;
}

export function makeLanguage(ID: string, fields: PlaceFields = {}): LanguageData {
  return {
    type: EntityType.Language,
    ID,
    nameDisplay: ID,
    pop: { overall: 0 },
    ...fields,
  } as LanguageData;
}

export const testThemeColors: MapThemeColors = {
  ocean: '#ffffff',
  land: '#bcbcbc',
  border: '#ffffff',
  primary: '#0000ff',
  secondary: '#cccccc',
  text: '#000000',
  card: 'card-colour',
};
