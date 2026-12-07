import type { Map as MapLibreMap } from 'maplibre-gl';

import type { LngLatBounds } from '@features/map/maplibre/view/getEntityBounds';
import { MAX_AUTO_ZOOM_IN } from '@features/map/maplibre/view/zoomLimits';

const FIT_PADDING = 0.075;

function fitToEntities(map: MapLibreMap, bounds: LngLatBounds, duration: number) {
  const { clientWidth, clientHeight } = map.getContainer();
  const vertical = clientHeight * FIT_PADDING;
  const horizontal = clientWidth * FIT_PADDING;
  map.fitBounds(bounds, {
    padding: { top: vertical, bottom: vertical, left: horizontal, right: horizontal },
    maxZoom: map.getMinZoom() + MAX_AUTO_ZOOM_IN,
    duration,
  });
}

export default fitToEntities;
