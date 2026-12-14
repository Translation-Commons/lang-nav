import { useMemo } from 'react';

import DrawableData from '@features/map/DrawableData';
import useDotFeatures from '@features/map/maplibre/dots/useDotFeatures';
import { DOTS_LAYER_ID, TERRITORIES_LAYER_ID } from '@features/map/maplibre/mapLayerIds';
import type { MapThemeColors } from '@features/map/maplibre/style/useMapThemeColors';
import useTerritoryContent from '@features/map/maplibre/territories/useTerritoryContent';
import useFeatureEntityLookup from '@features/map/maplibre/useFeatureEntityLookup';
import usePageParams from '@features/params/usePageParams';
import { ColoringFunctions } from '@features/transforms/coloring/useColors';
import Field from '@features/transforms/fields/Field';

import { EntityType } from '@entities/types/EntityTypes';

const DOT_LAYERS = [DOTS_LAYER_ID];
const DOT_AND_TERRITORY_LAYERS = [DOTS_LAYER_ID, TERRITORIES_LAYER_ID];

type Options = {
  drawableEntities: DrawableData[];
  coloringFunctions: ColoringFunctions;
  colors: MapThemeColors;
  mapWidthPx: number;
  sizeScalar: number;
};

// The layers restyle whenever this changes, so it only changes when its inputs do.
function useMapContent({
  drawableEntities,
  coloringFunctions,
  colors,
  mapWidthPx,
  sizeScalar,
}: Options) {
  const { entType, fieldFocus } = usePageParams();
  const { colorBy, getColor } = coloringFunctions;
  const colorFunction = colorBy === Field.None ? null : getColor;
  const { territoryIds, territoryFill, getTerritoryEntity } = useTerritoryContent({
    drawableEntities,
    getColor: colorFunction,
    colors,
  });
  const dots = useDotFeatures({
    drawableEntities,
    getColor: colorFunction,
    outlineColor: colors.primary,
    sizeScalar,
  });
  const getFeatureEntity = useFeatureEntityLookup(drawableEntities, getTerritoryEntity);

  return useMemo(() => {
    const showTerritories = entType !== EntityType.Language;
    return {
      dots,
      mapUnitPx: mapWidthPx / 360,
      showTerritories,
      interactiveLayerIds: showTerritories ? DOT_AND_TERRITORY_LAYERS : DOT_LAYERS,
      showLabels: fieldFocus !== Field.None,
      territoryIds,
      territoryFill,
      getFeatureEntity,
    };
  }, [dots, mapWidthPx, entType, fieldFocus, territoryIds, territoryFill, getFeatureEntity]);
}

export default useMapContent;
