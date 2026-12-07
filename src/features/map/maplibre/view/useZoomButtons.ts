import type { Map as MapLibreMap } from 'maplibre-gl';
import { useCallback } from 'react';

import { showWholeWorld } from '@features/map/maplibre/view/zoomLimits';

const ZOOM_STEP = Math.log2(1.5);
export const BUTTON_ANIMATION_MS = 300;

const zoomBy = (map: MapLibreMap | undefined, step: number) =>
  map?.zoomTo(map.getZoom() + step, { duration: BUTTON_ANIMATION_MS });

function useZoomButtons(map: MapLibreMap | undefined) {
  const zoomIn = useCallback(() => zoomBy(map, ZOOM_STEP), [map]);
  const zoomOut = useCallback(() => zoomBy(map, -ZOOM_STEP), [map]);
  const resetView = useCallback(() => map && showWholeWorld(map, BUTTON_ANIMATION_MS), [map]);
  return { zoomIn, zoomOut, resetView };
}

export default useZoomButtons;
