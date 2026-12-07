import type { Map as MapLibreMap } from 'maplibre-gl';
import { useCallback, useRef, useState } from 'react';

type HoveredFeature = { source: string; id: string | number };

function useHoveredFeature() {
  const hoveredRef = useRef<HoveredFeature>(undefined);
  const [cursor, setCursor] = useState('grab');

  const setHovered = useCallback((map: MapLibreMap, next: HoveredFeature | undefined) => {
    const previous = hoveredRef.current;
    if (previous?.source === next?.source && previous?.id === next?.id) return false;
    if (previous) map.setFeatureState(previous, { hover: false });
    if (next) map.setFeatureState(next, { hover: true });
    hoveredRef.current = next;
    setCursor(next ? 'pointer' : 'grab');
    return true;
  }, []);

  return { cursor, setHovered };
}

export default useHoveredFeature;
