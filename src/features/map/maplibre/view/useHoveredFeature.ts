import type { Map as MapLibreMap } from 'maplibre-gl';
import { useCallback, useRef } from 'react';

type HoveredFeature = { source: string; id: string | number };

function useHoveredFeature() {
  const hoveredRef = useRef<HoveredFeature>(undefined);

  const setHovered = useCallback((map: MapLibreMap, next: HoveredFeature | undefined) => {
    const previous = hoveredRef.current;
    if (previous?.source === next?.source && previous?.id === next?.id) return false;
    if (previous) map.setFeatureState(previous, { hover: false });
    if (next) map.setFeatureState(next, { hover: true });
    hoveredRef.current = next;
    // Set on the canvas, not through React, because a re-render here re-renders every layer.
    // Empty hands the cursor back to MapLibre: grab, or grabbing while dragging.
    map.getCanvas().style.cursor = next ? 'pointer' : '';
    return true;
  }, []);

  return { setHovered };
}

export default useHoveredFeature;
