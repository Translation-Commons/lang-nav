import DrawableData from '@features/map/DrawableData';
import getEntityPosition, { getPlacedEntity } from '@features/map/maplibre/getEntityPosition';
import type { GeoBounds } from '@features/map/maplibre/view/geoBounds';

import { EntityType } from '@entities/types/EntityTypes';

// Web Mercator can't show the poles; MapLibre stops at about 85 degrees.
const MAX_LATITUDE = 85;

// The box is grown around large countries so their edges aren't cut off.
function getEntityBounds(entities: DrawableData[]): GeoBounds | undefined {
  let west = Infinity;
  let south = Infinity;
  let east = -Infinity;
  let north = -Infinity;

  entities.forEach((ent) => {
    const position = getEntityPosition(ent);
    if (!position) return;
    const [longitude, latitude] = position;
    const margin = getMarginDegrees(ent);
    west = Math.min(west, longitude - margin);
    east = Math.max(east, longitude + margin);
    south = Math.min(south, latitude - margin);
    north = Math.max(north, latitude + margin);
  });

  if (west === Infinity) return undefined;
  return { west, south: clampLatitude(south), east, north: clampLatitude(north) };
}

function clampLatitude(latitude: number): number {
  return Math.min(Math.max(latitude, -MAX_LATITUDE), MAX_LATITUDE);
}

function getMarginDegrees(ent: DrawableData): number {
  const placed = getPlacedEntity(ent);
  if (placed?.type === EntityType.Territory && placed.landArea && placed.landArea > 1_000_000) {
    return placed.landArea ** 0.5 / 100;
  }
  return 0;
}

export default getEntityBounds;
