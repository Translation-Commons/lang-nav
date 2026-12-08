import type {
  Map as MapLibreMap,
  MapGeoJSONFeature,
  MapLayerMouseEvent,
  MapMouseEvent,
} from 'maplibre-gl';
import { useCallback } from 'react';

import useHoverCard from '@features/layers/hovercard/useHoverCard';
import MapHoverCard from '@features/map/MapHoverCard';
import type { FeatureEntity } from '@features/map/maplibre/FeatureEntity';
import useHoveredFeature from '@features/map/maplibre/view/useHoveredFeature';

type Options = {
  getFeatureEntity: (feature: MapGeoJSONFeature) => FeatureEntity | undefined;
  allowSidebar: boolean;
};

function useFeatureHover({ getFeatureEntity, allowSidebar }: Options) {
  const { showHoverCard, onMouseLeaveTriggeringElement } = useHoverCard();
  const { cursor, setHovered } = useHoveredFeature();

  const clearHover = useCallback(
    (map: MapLibreMap) => {
      if (setHovered(map, undefined)) onMouseLeaveTriggeringElement();
    },
    [setHovered, onMouseLeaveTriggeringElement],
  );

  const onMouseMove = useCallback(
    (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0];
      // The Siachen Glacier shape's iso is '', which can't hold feature state.
      const hasId = feature?.id != null && feature.id !== '';
      const match = feature && hasId ? getFeatureEntity(feature) : undefined;
      if (!feature || !match) return clearHover(event.target);
      if (!setHovered(event.target, { source: feature.source, id: feature.id! })) return;
      const { clientX, clientY } = event.originalEvent;
      showHoverCard(
        <MapHoverCard ent={match.ent} allowSidebar={allowSidebar} showData={match.showData} />,
        clientX,
        clientY,
      );
    },
    [getFeatureEntity, setHovered, clearHover, showHoverCard, allowSidebar],
  );

  // Fires whenever the pointer leaves the canvas, including onto the zoom buttons above it,
  // where MapLibre's own mouseleave would still see the feature underneath.
  const onMouseOut = useCallback((event: MapMouseEvent) => clearHover(event.target), [clearHover]);

  return { cursor, onMouseMove, onMouseOut };
}

export default useFeatureHover;
