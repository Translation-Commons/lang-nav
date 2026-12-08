import type { MapGeoJSONFeature } from 'maplibre-gl';

import DrawableData from '@features/map/DrawableData';
import type { FeatureEntity } from '@features/map/maplibre/FeatureEntity';
import useFeatureClick from '@features/map/maplibre/view/useFeatureClick';
import useFeatureHover from '@features/map/maplibre/view/useFeatureHover';

type Options = {
  getFeatureEntity: (feature: MapGeoJSONFeature) => FeatureEntity | undefined;
  interactiveLayerIds: string[];
  onClick: (ent: DrawableData) => void;
  allowSidebar: boolean;
};

export type MapPointer = ReturnType<typeof useMapPointer>;

function useMapPointer({ getFeatureEntity, interactiveLayerIds, onClick, allowSidebar }: Options) {
  return {
    ...useFeatureHover({ getFeatureEntity, allowSidebar }),
    onClick: useFeatureClick({ getFeatureEntity, interactiveLayerIds, onClick }),
  };
}

export default useMapPointer;
