import type { Map as MapLibreMap } from 'maplibre-gl';
import { useCallback, useEffect, useRef, useState } from 'react';

import { getProjectionType } from '@features/map/maplibre/style/getProjectionType';
import fitToEntities from '@features/map/maplibre/view/fitToEntities';
import type { GeoBounds } from '@features/map/maplibre/view/geoBounds';
import useKeepViewOnResize from '@features/map/maplibre/view/useKeepViewOnResize';
import useZoomButtons, { BUTTON_ANIMATION_MS } from '@features/map/maplibre/view/useZoomButtons';
import { applyZoomLimits, showWholeWorld } from '@features/map/maplibre/view/zoomLimits';
import type { MapProjection } from '@features/params/useStoredMapSettings';

const FIT_ANIMATION_MS = 400;
const WORLD_VIEW = 'world';

function getViewKey(entityBounds: GeoBounds | undefined, projection: MapProjection): string {
  const bounds = entityBounds
    ? [entityBounds.west, entityBounds.south, entityBounds.east, entityBounds.north]
        .map((value) => value.toFixed(2))
        .join()
    : WORLD_VIEW;
  return `${projection}:${bounds}`;
}

// Instant until the entities have been framed once, so the map doesn't visibly fly from the world
// to them while the page is still loading.
function frameView(map: MapLibreMap, entityBounds: GeoBounds | undefined, isFirstFit: boolean) {
  applyZoomLimits(map);
  if (!entityBounds) return showWholeWorld(map, isFirstFit ? 0 : BUTTON_ANIMATION_MS);
  fitToEntities(map, entityBounds, isFirstFit ? 0 : FIT_ANIMATION_MS);
}

function useMapCamera(entityBounds: GeoBounds | undefined, projection: MapProjection) {
  const [map, setMap] = useState<MapLibreMap>();
  const [hasSize, setHasSize] = useState(false);
  useKeepViewOnResize(
    map,
    useCallback(() => setHasSize(true), []),
  );

  const onLoad = useCallback((loadedMap: MapLibreMap) => {
    loadedMap.touchZoomRotate.disableRotation();
    loadedMap.keyboard.disableRotation();
    setMap(loadedMap);
  }, []);

  // What the camera last framed, so a rerender with equal bounds doesn't move it again.
  const lastViewRef = useRef<string>(undefined);
  const hasFittedRef = useRef(false);
  useEffect(() => {
    if (!map || !hasSize) return;
    const view = getViewKey(entityBounds, projection);
    if (lastViewRef.current === view) return;
    // The projection changes with the restyled map, a moment after the setting, and both the
    // world's size and the framing depend on it.
    const frameOnceProjected = () => {
      if ((map.getProjection()?.type ?? 'mercator') !== getProjectionType(projection)) return;
      map.off('styledata', frameOnceProjected);
      lastViewRef.current = view;
      frameView(map, entityBounds, !hasFittedRef.current);
      if (entityBounds) hasFittedRef.current = true;
    };
    map.on('styledata', frameOnceProjected);
    frameOnceProjected();
    return () => {
      map.off('styledata', frameOnceProjected);
    };
  }, [map, hasSize, entityBounds, projection]);

  return { map, onLoad, buttons: useZoomButtons(map) };
}

export default useMapCamera;
