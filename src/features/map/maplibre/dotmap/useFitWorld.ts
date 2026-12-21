import type { Map as MapLibreMapInstance } from 'maplibre-gl';
import { useCallback } from 'react';

import useKeepViewOnResize from '@features/map/maplibre/view/useKeepViewOnResize';
import { applyZoomLimits, showWholeWorld } from '@features/map/maplibre/view/zoomLimits';

/** Keeps the whole world in view as the map resizes. */
export default function useFitWorld(map: MapLibreMapInstance | undefined): void {
  const fitWorld = useCallback(() => {
    if (!map) return;
    applyZoomLimits(map);
    showWholeWorld(map, 0);
  }, [map]);
  useKeepViewOnResize(map, fitWorld);
}
