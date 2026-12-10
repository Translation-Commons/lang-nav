import { useMemo } from 'react';

import { useDataContext } from '@features/data/context/useDataContext';
import getDrawableEntities from '@features/map/maplibre/getDrawableEntities';
import useMapThemeColors from '@features/map/maplibre/style/useMapThemeColors';
import useMapContent from '@features/map/maplibre/useMapContent';
import getEntityBounds from '@features/map/maplibre/view/getEntityBounds';
import useContainerWidth from '@features/map/maplibre/view/useContainerWidth';
import useMapCamera from '@features/map/maplibre/view/useMapCamera';
import usePageParams from '@features/params/usePageParams';
import useColors from '@features/transforms/coloring/useColors';
import { useSortFunction } from '@features/transforms/sorting/sort';

import { EntityData } from '@entities/types/EntityTypes';

// The dot sizes were tuned on a 1200px-wide map.
const DOT_SIZE_REFERENCE_WIDTH_PX = 1200;

function useEntityMapModel(entities: EntityData[], maxWidth: number) {
  const { entType } = usePageParams();
  const sortFunction = useSortFunction();
  const colors = useMapThemeColors();
  const container = useContainerWidth();

  // Coordinates are added to the same entity objects once supplemental data loads, so the
  // loading stage is what says to place everything again.
  const { loadingStage } = useDataContext();
  const drawableEntities = useMemo(
    () => getDrawableEntities([...entities].sort(sortFunction), entType),
    [entities, sortFunction, entType, loadingStage],
  );
  const coloringFunctions = useColors({ ents: drawableEntities });
  const entityBounds = useMemo(() => getEntityBounds(drawableEntities), [drawableEntities]);
  const camera = useMapCamera(entityBounds);
  const content = useMapContent({
    drawableEntities,
    coloringFunctions,
    colors,
    mapWidthPx: container.width,
    sizeScalar: DOT_SIZE_REFERENCE_WIDTH_PX / maxWidth,
  });

  return { drawableEntities, coloringFunctions, colors, container, camera, content };
}

export default useEntityMapModel;
