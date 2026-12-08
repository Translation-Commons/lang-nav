import type { CameraOptions, Map as MapLibreMap } from 'maplibre-gl';

import type { LngLatBounds } from '@features/map/maplibre/view/getEntityBounds';

// The inhabited world, centred 11° east like the old map so the Pacific isn't split.
export const WORLD_BOUNDS: LngLatBounds = [
  [-169, -56],
  [191, 76],
];
// Fitting to a few nearby entities shouldn't zoom in further than 8x past the world.
export const MAX_AUTO_ZOOM_IN = Math.log2(8);
const MAX_ZOOM_IN = Math.log2(16);
// MapLibre rejects a minimum zoom below this.
const LOWEST_ZOOM = -2;

export function getWorldCamera(map: MapLibreMap): CameraOptions {
  return map.cameraForBounds(WORLD_BOUNDS) ?? {};
}

// The whole world's zoom depends on the map's size, so this runs again on every resize.
export function applyZoomLimits(map: MapLibreMap) {
  // A map with no size yet can't fit the world at any finite zoom.
  const worldZoom = getWorldCamera(map).zoom ?? LOWEST_ZOOM;
  const minZoom = Number.isFinite(worldZoom) ? Math.max(LOWEST_ZOOM, worldZoom) : LOWEST_ZOOM;
  const maxZoom = minZoom + MAX_ZOOM_IN;
  // MapLibre refuses a minimum above the current maximum, so a range moving up sets its top first.
  if (minZoom > map.getMaxZoom()) {
    map.setMaxZoom(maxZoom);
    map.setMinZoom(minZoom);
  } else {
    map.setMinZoom(minZoom);
    map.setMaxZoom(maxZoom);
  }
}

export function showWholeWorld(map: MapLibreMap, duration: number) {
  map.easeTo({ ...getWorldCamera(map), duration });
}
