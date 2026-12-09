import type { Map as MapLibreMap } from 'maplibre-gl';
import { useCallback, useEffect, useRef, useState } from 'react';

import fitToEntities from '@features/map/maplibre/view/fitToEntities';
import type { LngLatBounds } from '@features/map/maplibre/view/getEntityBounds';
import useKeepViewOnResize from '@features/map/maplibre/view/useKeepViewOnResize';
import useZoomButtons, { BUTTON_ANIMATION_MS } from '@features/map/maplibre/view/useZoomButtons';
import { applyZoomLimits, showWholeWorld } from '@features/map/maplibre/view/zoomLimits';

const FIT_ANIMATION_MS = 400;
const WORLD_VIEW = 'world';

function useMapCamera(entityBounds: LngLatBounds | undefined) {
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
    const view = entityBounds
      ? entityBounds
          .flat()
          .map((value) => value.toFixed(2))
          .join()
      : WORLD_VIEW;
    if (lastViewRef.current === view) return;
    lastViewRef.current = view;
    applyZoomLimits(map);
    // Instant until the entities have been framed once, so the map doesn't visibly fly from the
    // world to them while the page is still loading.
    const isFirstFit = !hasFittedRef.current;
    if (!entityBounds) return showWholeWorld(map, isFirstFit ? 0 : BUTTON_ANIMATION_MS);
    fitToEntities(map, entityBounds, isFirstFit ? 0 : FIT_ANIMATION_MS);
    hasFittedRef.current = true;
  }, [map, hasSize, entityBounds]);

  return { map, onLoad, buttons: useZoomButtons(map) };
}

export default useMapCamera;
