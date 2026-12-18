import { sortByPopulation } from '@features/transforms/sorting/sort';

import { LanguageData, LanguageScope } from '@entities/language/LanguageTypes';
import { getLanguageRootLanguageFamily } from '@entities/language/relations/LanguageFamilyUtils';
import { LanguageISOStatus } from '@entities/language/vitality/VitalityTypes';
import { TerritoryData, TerritoryScope } from '@entities/territory/TerritoryTypes';

import { RiskStatus, toRiskStatus } from './riskStatus';

export const REGIONS = ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania'] as const;
export type Region = (typeof REGIONS)[number];

const REGION_BY_UN_CODE: Record<string, Region> = {
  '002': 'Africa',
  '019': 'Americas',
  '142': 'Asia',
  '150': 'Europe',
  '009': 'Oceania',
};

export type FadingLanguage = {
  lang: LanguageData;
  status: RiskStatus;
  pop: number;
  /** Undefined for an isolate: a language with no known relatives. */
  family?: string;
  region?: Region;
  /** Shifted past the date line like the app's map, so the Pacific stays together. */
  lngLat: [number, number];
};

/** Living ISO languages that Glottolog rates and that have a place on the map. */
export function getFadingLanguages(all: LanguageData[]): FadingLanguage[] {
  const out: FadingLanguage[] = [];
  for (const lang of all) {
    if (lang.scope !== LanguageScope.Language) continue;
    if (lang.vitality?.iso !== LanguageISOStatus.Living) continue;
    const status = toRiskStatus(lang.vitality?.glottolog);
    if (status == null) continue;
    const lngLat = getLngLat(lang);
    if (!lngLat) continue;
    out.push({
      lang,
      status,
      pop: lang.pop.overall ?? lang.pop.rough ?? 0,
      family: getFamilyName(lang),
      region: getRegion(lang),
      lngLat,
    });
  }
  return out;
}

function getLngLat({ latitude, longitude }: LanguageData): [number, number] | undefined {
  if (latitude == null || longitude == null) return undefined;
  // 0,0 means the coordinates are missing, not a place in the Gulf of Guinea.
  if (latitude === 0 && longitude === 0) return undefined;
  return [longitude < -169 ? longitude + 360 : longitude, latitude];
}

function getFamilyName(lang: LanguageData): string | undefined {
  const root = getLanguageRootLanguageFamily(lang);
  return root === lang ? undefined : root.nameDisplay;
}

/** The UN continent of the territory with the most speakers. */
function getRegion(lang: LanguageData): Region | undefined {
  const locale = lang.locales.filter((l) => l.territory != null).sort(sortByPopulation)[0];
  let territory: TerritoryData | undefined = locale?.territory;
  for (let depth = 0; territory && depth < 6; depth++) {
    if (territory.scope === TerritoryScope.Continent) return REGION_BY_UN_CODE[territory.ID];
    territory = territory.parentUNRegion;
  }
  return undefined;
}
