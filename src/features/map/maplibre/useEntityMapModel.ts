import type { Map as MapLibreMap } from 'maplibre-gl';
import { useMemo } from 'react';

import { useDataContext } from '@features/data/context/useDataContext';
import useDroppedEntityLog from '@features/map/maplibre/debug/useDroppedEntityLog';
import useMapDebugging from '@features/map/maplibre/debug/useMapDebugging';
import getDrawableEntities from '@features/map/maplibre/getDrawableEntities';
import useDrawnProjection from '@features/map/maplibre/projection/useDrawnProjection';
import useMapThemeColors from '@features/map/maplibre/style/useMapThemeColors';
import useMapContent from '@features/map/maplibre/useMapContent';
import type { MapName } from '@features/map/maplibre/useMapErrors';
import getEntityBounds from '@features/map/maplibre/view/getEntityBounds';
import useContainerWidth from '@features/map/maplibre/view/useContainerWidth';
import useMapCamera from '@features/map/maplibre/view/useMapCamera';
import useRevealInView from '@features/map/maplibre/view/useRevealInView';
import usePageParams from '@features/params/usePageParams';
import useColors from '@features/transforms/coloring/useColors';
import { useSortFunction } from '@features/transforms/sorting/sort';

import { EntityData, EntityType } from '@entities/types/EntityTypes';

// The dot sizes were tuned on a 1200px-wide map.
const DOT_SIZE_REFERENCE_WIDTH_PX = 1200;

// Languages are many and only drawn as dots, so the limit counts the ones in view. 0 is no limit.
function getLimitInView(entType: EntityType, limit: number): number {
  return entType === EntityType.Language ? limit : 0;
}

function useDrawableEntities(entities: EntityData[], entType: EntityType) {
  const sortFunction = useSortFunction();
  // Coordinates are added to the same entity objects once supplemental data loads, so the
  // loading stage is what says to place everything again.
  const { loadingStage } = useDataContext();
  return useMemo(
    () => getDrawableEntities([...entities].sort(sortFunction), entType),
    [entities, sortFunction, entType, loadingStage],
  );
}

function useEntityMapModel(entities: EntityData[], maxWidth: number, mapName: MapName) {
  const { entType, limit } = usePageParams();
  const projection = useDrawnProjection(mapName);
  const colors = useMapThemeColors();
  const container = useContainerWidth();
  const drawableEntities = useDrawableEntities(entities, entType);
  const coloringFunctions = useColors({ ents: drawableEntities });
  const entityBounds = useMemo(() => getEntityBounds(drawableEntities), [drawableEntities]);
  // Before the map's first draw there's no map for the camera to move, so the projection it's
  // given then doesn't matter.
  const camera = useMapCamera(entityBounds, projection.drawn ?? 'flat');
  const content = useMapContent({
    drawableEntities,
    coloringFunctions,
    colors,
    mapWidthPx: container.width,
    sizeScalar: DOT_SIZE_REFERENCE_WIDTH_PX / maxWidth,
  });

  const limitInView = getLimitInView(entType, limit);
  const minOrder = useRevealInView(camera.map, content.dots, limitInView, content.mapUnitPx);

  const debugging = useMapDebugging(mapName);
  useDroppedEntityLog(mapName, { entities, drawableEntities, shapeIds: debugging.shapeIds });
  const onLoad = (map: MapLibreMap) => {
    camera.onLoad(map);
    debugging.onLoad(map);
  };

  return {
    drawableEntities,
    coloringFunctions,
    colors,
    container,
    camera,
    content,
    minOrder,
    projection,
    onLoad,
  };
}

export default useEntityMapModel;
