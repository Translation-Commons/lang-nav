import type { FeatureCollection, Point } from 'geojson';
import type { Map as MapLibreMap } from 'maplibre-gl';
import { useEffect, useState } from 'react';

import type { DotProperties } from '@features/map/maplibre/dots/buildDotFeatures';
import { getMinOrderInView, getRevealedDotPaint } from '@features/map/maplibre/dots/revealDots';
import { DOTS_LAYER_ID } from '@features/map/maplibre/mapLayerIds';
import { fromMapLibreBounds } from '@features/map/maplibre/view/geoBounds';
import { isRobinson } from '@features/map/maplibre/view/zoomLimits';

function paintRevealedDots(map: MapLibreMap, minOrder: number, mapUnitPx: number) {
  const paint = getRevealedDotPaint(minOrder, mapUnitPx);
  map.setPaintProperty(DOTS_LAYER_ID, 'circle-radius', paint['circle-radius']);
  map.setPaintProperty(DOTS_LAYER_ID, 'circle-stroke-width', paint['circle-stroke-width']);
}

// Robinson's meridians curve, so the lng/lat box getBounds gives reaches past the screen's
// corners, and the limit would go partly to dots just off screen. Projecting every dot costs too
// much per frame, so only the ones inside the box are projected.
function getOnCanvasCheck(map: MapLibreMap) {
  if (!isRobinson(map)) return undefined;
  const { clientWidth, clientHeight } = map.getContainer();
  return (coordinates: number[]) => {
    const { x, y } = map.project(coordinates as [number, number]);
    return x >= 0 && x <= clientWidth && y >= 0 && y <= clientHeight;
  };
}

// Keeps at most `limit` dots in view, the most important ones there, and returns the cut-off
// `order` for the layers. While the map moves, the dot layer is repainted directly at most once a
// frame, since going through React would re-render the whole map every frame. React gets the
// final cut-off when the move ends, and the labels follow then: changing their filter makes
// MapLibre reprocess every dot, which is too slow for every frame.
function useRevealInView(
  map: MapLibreMap | undefined,
  dots: FeatureCollection<Point, DotProperties>,
  limit: number,
  mapUnitPx: number,
): number {
  const [minOrder, setMinOrder] = useState(0);

  useEffect(() => {
    if (!map || limit < 1) return setMinOrder(0);
    let frame: number | undefined;
    const readMinOrderInView = () =>
      getMinOrderInView(dots, fromMapLibreBounds(map.getBounds()), limit, getOnCanvasCheck(map));
    // React paints this one, so a move that keeps it needs no repaint.
    let paintedMinOrder = readMinOrderInView();

    const repaint = () => {
      frame = undefined;
      const next = readMinOrderInView();
      // The layer arrives with the style, a little after the map itself.
      if (next === paintedMinOrder || !map.getLayer(DOTS_LAYER_ID)) return;
      paintedMinOrder = next;
      paintRevealedDots(map, next, mapUnitPx);
    };
    const onMove = () => {
      frame ??= requestAnimationFrame(repaint);
    };
    const onMoveEnd = () => setMinOrder(readMinOrderInView());

    setMinOrder(paintedMinOrder);
    map.on('move', onMove);
    map.on('moveend', onMoveEnd);
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      map.off('move', onMove);
      map.off('moveend', onMoveEnd);
    };
  }, [map, dots, limit, mapUnitPx]);

  return minOrder;
}

export default useRevealInView;
