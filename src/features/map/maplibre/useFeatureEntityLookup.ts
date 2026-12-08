import type { MapGeoJSONFeature } from 'maplibre-gl';
import { useCallback, useMemo } from 'react';

import DrawableData from '@features/map/DrawableData';
import type { FeatureEntity } from '@features/map/maplibre/FeatureEntity';
import { DOTS_SOURCE_ID } from '@features/map/maplibre/mapLayerIds';

function useFeatureEntityLookup(
  drawableEntities: DrawableData[],
  getTerritoryEntity: (territoryId: string) => FeatureEntity | undefined,
) {
  const entitiesById = useMemo(
    () => new Map(drawableEntities.map((ent) => [ent.ID, ent])),
    [drawableEntities],
  );
  return useCallback(
    (feature: MapGeoJSONFeature): FeatureEntity | undefined => {
      const id = String(feature.id);
      if (feature.source !== DOTS_SOURCE_ID) return getTerritoryEntity(id);
      const ent = entitiesById.get(id);
      return ent && { ent, showData: true };
    },
    [entitiesById, getTerritoryEntity],
  );
}

export default useFeatureEntityLookup;
