import { useMemo } from 'react';

import DrawableData from '@features/map/DrawableData';
import { resolveCssColor } from '@features/map/maplibre/style/resolveCssColor';
import type { MapThemeColors } from '@features/map/maplibre/style/useMapThemeColors';
import getTerritoryFill from '@features/map/maplibre/territories/getTerritoryFill';
import usePageParams from '@features/params/usePageParams';
import { getColorGradientFunction } from '@features/transforms/coloring/getColorGradientFunction';

import { EntityType } from '@entities/types/EntityTypes';

type Options = {
  territoryIds: string[];
  entitiesByTerritory: Record<string, DrawableData[]>;
  getColor: ((ent: DrawableData) => string | undefined) | null;
  colors: MapThemeColors;
};

function useTerritoryFill({ territoryIds, entitiesByTerritory, getColor, colors }: Options) {
  const { entType, colorGradient } = usePageParams();
  const { primary, secondary, land } = colors;
  return useMemo(() => {
    // In the locale view, a country without the locale is the bottom of the colour scale.
    const noData =
      entType === EntityType.Locale ? getColorGradientFunction(colorGradient)(0) : land;
    return getTerritoryFill({
      territoryIds,
      entitiesByTerritory,
      getColor,
      colors: { primary, secondary, noData: resolveCssColor(noData) },
    });
  }, [
    territoryIds,
    entitiesByTerritory,
    getColor,
    primary,
    secondary,
    land,
    entType,
    colorGradient,
  ]);
}

export default useTerritoryFill;
