import DrawableData from '@features/map/DrawableData';
import { getPlacedEntity } from '@features/map/maplibre/getEntityPosition';

// Country shapes are keyed by country code, but in the locale view the pins are locale IDs.
function getPinnedTerritoryIds(pinnedIds: string[], drawableEntities: DrawableData[]): string[] {
  const pinned = new Set(pinnedIds);
  return drawableEntities
    .filter((ent) => pinned.has(ent.ID))
    .flatMap((ent) => getPlacedEntity(ent)?.ID ?? []);
}

export default getPinnedTerritoryIds;
