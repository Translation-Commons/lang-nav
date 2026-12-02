import DrawableData from '@features/map/DrawableData';

import type { LanguageData } from '@entities/language/LanguageTypes';
import type { TerritoryData } from '@entities/territory/TerritoryTypes';
import { EntityType } from '@entities/types/EntityTypes';

// Locales have no place of their own, so they're drawn on their territory.
export function getPlacedEntity(ent: DrawableData): LanguageData | TerritoryData | undefined {
  if (ent.type === EntityType.Locale) return ent.territory;
  return ent;
}

// Longitudes just west of the date line move to its east side, so places like the Aleutians
// stay next to the rest of the Pacific instead of the far left.
function getEntityPosition(ent: DrawableData): [number, number] | undefined {
  const placed = getPlacedEntity(ent);
  if (!placed) return undefined;
  const { latitude, longitude } = placed;
  if (latitude == null || longitude == null) return undefined;
  // 0,0 means the coordinates are missing, not a place in the Gulf of Guinea.
  if (latitude === 0 && longitude === 0) return undefined;
  return [longitude < -169 ? longitude + 360 : longitude, latitude];
}

export default getEntityPosition;
