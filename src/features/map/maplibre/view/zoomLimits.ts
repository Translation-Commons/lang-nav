import type { CameraOptions, Map as MapLibreMap } from 'maplibre-gl';

import { type GeoBounds, toMapLibreBounds } from '@features/map/maplibre/view/geoBounds';

// The inhabited world, centred 11° east like the old map so the Pacific isn't split.
export const WORLD_BOUNDS: GeoBounds = { west: -169, south: -56, east: 191, north: 76 };
// Fitting to a few nearby entities shouldn't zoom in further than 8x past the world.
export const MAX_AUTO_ZOOM_IN = Math.log2(8);
const MAX_ZOOM_IN = Math.log2(16);
// MapLibre rejects a minimum zoom below this.
const LOWEST_ZOOM = -2;

// The globe faces Africa and Europe, tilted a little north, where most people live.
const GLOBE_CENTER: [number, number] = [11, 15];
// Leaves a little space around the globe, so it doesn't touch the top and bottom of the map.
const GLOBE_HEIGHT_SHARE = 0.92;
const TILE_SIZE_PX = 512;

export function isGlobe(map: MapLibreMap): boolean {
  return map.getProjection()?.type === 'globe';
}

export function getWorldCamera(map: MapLibreMap): CameraOptions {
  if (!isGlobe(map)) return map.cameraForBounds(toMapLibreBounds(WORLD_BOUNDS)) ?? {};
  // At zoom z the globe is 512 * 2^z / π pixels across.
  const height = map.getContainer().clientHeight * GLOBE_HEIGHT_SHARE;
  return { center: GLOBE_CENTER, zoom: Math.log2((height * Math.PI) / TILE_SIZE_PX) };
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
