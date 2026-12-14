import { useCallback, useMemo } from 'react';

import DrawableData from '@features/map/DrawableData';
import getPinnedTerritoryIds from '@features/map/maplibre/territories/getPinnedTerritoryIds';
import type useMapContent from '@features/map/maplibre/useMapContent';
import useMapPointer from '@features/map/maplibre/view/useMapPointer';
import usePageParams from '@features/params/usePageParams';

const NO_PINS: string[] = [];

type Options = {
  content: ReturnType<typeof useMapContent>;
  drawableEntities: DrawableData[];
  allowSidebar: boolean;
};

function useMapInteraction({ content, drawableEntities, allowSidebar }: Options) {
  const { pinned } = usePageParams();
  const pinnedIds = allowSidebar ? pinned : NO_PINS;
  const pinnedTerritoryIds = useMemo(
    () => getPinnedTerritoryIds(pinnedIds, drawableEntities),
    [pinnedIds, drawableEntities],
  );
  const pointer = useMapPointer({
    getFeatureEntity: content.getFeatureEntity,
    interactiveLayerIds: content.interactiveLayerIds,
    onClick: useOpenOrPinEntity(allowSidebar),
    allowSidebar,
  });
  return { pinnedIds, pinnedTerritoryIds, ...pointer };
}

// With a card list below the map a click pins the entity there; otherwise it opens its details.
function useOpenOrPinEntity(allowSidebar: boolean) {
  const { pinned, updatePageParams } = usePageParams();
  return useCallback(
    (entity: DrawableData) => {
      if (!allowSidebar) return updatePageParams({ entID: entity.ID });
      updatePageParams({
        pinned: pinned.includes(entity.ID)
          ? pinned.filter((id) => id !== entity.ID)
          : [...pinned, entity.ID],
      });
    },
    [pinned, updatePageParams, allowSidebar],
  );
}

export default useMapInteraction;
