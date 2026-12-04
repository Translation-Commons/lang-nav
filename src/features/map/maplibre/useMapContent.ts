import { useMemo } from 'react';

import DrawableData from '@features/map/DrawableData';
import buildDotFeatures from '@features/map/maplibre/dots/buildDotFeatures';
import type { MapThemeColors } from '@features/map/maplibre/style/useMapThemeColors';
import useTerritoryContent from '@features/map/maplibre/territories/useTerritoryContent';
import usePageParams from '@features/params/usePageParams';
import { ColoringFunctions } from '@features/transforms/coloring/useColors';
import Field from '@features/transforms/fields/Field';
import useScale from '@features/transforms/scales/useScale';

import { EntityType } from '@entities/types/EntityTypes';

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
  coloringFunctions: { colorBy, getColor },
  colors,
  mapWidthPx,
  sizeScalar,
}: Options) {
  const { entType, scaleBy, fieldFocus } = usePageParams();
  const { getScale } = useScale({ ents: drawableEntities, scaleBy });
  const colorFunction = colorBy === Field.None ? null : getColor;
  const { territoryIds, territoryFill } = useTerritoryContent({
    drawableEntities,
    getColor: colorFunction,
    colors,
  });

  // The dots only use the primary colour, so a theme change that keeps it doesn't rebuild them.
  const primaryColor = colors.primary;
  const dots = useMemo(
    () =>
      buildDotFeatures(drawableEntities, {
        mapUnitPx: mapWidthPx / 360,
        sizeScalar,
        getScale,
        getColor: colorFunction,
        outlineColor: primaryColor,
        labelField: fieldFocus,
      }),
    [drawableEntities, mapWidthPx, sizeScalar, getScale, colorFunction, primaryColor, fieldFocus],
  );

  return useMemo(
    () => ({
      dots,
      showTerritories: entType !== EntityType.Language,
      showLabels: fieldFocus !== Field.None,
      territoryIds,
      territoryFill,
    }),
    [dots, entType, fieldFocus, territoryIds, territoryFill],
  );
}

export default useMapContent;
