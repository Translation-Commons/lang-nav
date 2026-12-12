import type { Map as MapLibreMap } from 'maplibre-gl';

import { type GeoBounds, toMapLibreBounds } from '@features/map/maplibre/view/geoBounds';
import { isGlobe, MAX_AUTO_ZOOM_IN, showWholeWorld } from '@features/map/maplibre/view/zoomLimits';

const FIT_PADDING = 0.075;
// A globe shows one side of the world, so results spread wider than this show the whole globe.
const GLOBE_MAX_FIT_DEGREES = 150;

function fitToEntities(map: MapLibreMap, bounds: GeoBounds, duration: number) {
  const { west, east } = bounds;
  if (isGlobe(map) && east - west > GLOBE_MAX_FIT_DEGREES) return showWholeWorld(map, duration);
  const { clientWidth, clientHeight } = map.getContainer();
  const vertical = clientHeight * FIT_PADDING;
  const horizontal = clientWidth * FIT_PADDING;
  map.fitBounds(toMapLibreBounds(bounds), {
    padding: { top: vertical, bottom: vertical, left: horizontal, right: horizontal },
    maxZoom: map.getMinZoom() + MAX_AUTO_ZOOM_IN,
    duration,
  });
}

export default fitToEntities;
