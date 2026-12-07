import type { MapGeoJSONFeature, MapMouseEvent } from 'maplibre-gl';
import { useCallback } from 'react';

import DrawableData from '@features/map/DrawableData';
import type { FeatureEntity } from '@features/map/maplibre/FeatureEntity';

type Options = {
  getFeatureEntity: (feature: MapGeoJSONFeature) => FeatureEntity | undefined;
  interactiveLayerIds: string[];
  onClick: (ent: DrawableData) => void;
};

// What was under the last mouse move is stale if the map zoomed since, so look again.
function useFeatureClick({ getFeatureEntity, interactiveLayerIds, onClick }: Options) {
  return useCallback(
    (event: MapMouseEvent) => {
      const map = event.target;
      // Querying a layer the style hasn't added yet makes MapLibre log an error.
      const layers = interactiveLayerIds.filter((layerId) => map.getLayer(layerId));
      const [feature] = map.queryRenderedFeatures(event.point, { layers });
      const match = feature && getFeatureEntity(feature);
      if (match) onClick(match.ent);
    },
    [interactiveLayerIds, getFeatureEntity, onClick],
  );
}

export default useFeatureClick;
