import { ROBINSON_PROJECTION_NAME } from '@features/map/maplibre/projection/robinsonDefinition';
import type { MapProjection } from '@features/params/useStoredMapSettings';

// MapLibre's name for each projection, which the style sets and the camera waits for.
const PROJECTION_TYPES: Record<MapProjection, string> = {
  flat: 'mercator',
  robinson: ROBINSON_PROJECTION_NAME,
  globe: 'globe',
};

export function getProjectionType(projection: MapProjection): string {
  return PROJECTION_TYPES[projection];
}
