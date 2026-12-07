import type { Map as MapLibreMap } from 'maplibre-gl';
import { useEffect } from 'react';

import { applyZoomLimits, showWholeWorld } from '@features/map/maplibre/view/zoomLimits';

// Keeps the same area in view when the map is resized, by zooming with its width. Until the map
// has a width there's no view to keep, so it only calls onSized once one appears.
function useKeepViewOnResize(map: MapLibreMap | undefined, onSized: () => void) {
  useEffect(() => {
    if (!map) return;
    // The map may have been laid out after it loaded but before this listener was added.
    let lastWidth = map.getContainer().clientWidth;
    if (lastWidth > 0) onSized();
    const onResize = () => {
      const width = map.getContainer().clientWidth;
      if (width === 0 || width === lastWidth) return;
      if (lastWidth === 0) {
        lastWidth = width;
        return onSized();
      }
      const wasShowingWorld = map.getZoom() <= map.getMinZoom() + 0.01;
      applyZoomLimits(map);
      // Moving the camera now would cut short an animation already heading somewhere, such as
      // the fit onto newly filtered entities. The next resize catches up from lastWidth.
      if (map.isMoving()) return;
      const zoomChange = Math.log2(width / lastWidth);
      lastWidth = width;
      if (wasShowingWorld) showWholeWorld(map, 0);
      else map.setZoom(map.getZoom() + zoomChange);
    };
    map.on('resize', onResize);
    return () => {
      map.off('resize', onResize);
    };
  }, [map, onSized]);
}

export default useKeepViewOnResize;
