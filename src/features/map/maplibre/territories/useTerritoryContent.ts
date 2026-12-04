import { useMemo } from 'react';

import { useDataContext } from '@features/data/context/useDataContext';
import DrawableData from '@features/map/DrawableData';
import { getPlacedEntity } from '@features/map/maplibre/getEntityPosition';
import { resolveCssColor } from '@features/map/maplibre/style/resolveCssColor';
import type { MapThemeColors } from '@features/map/maplibre/style/useMapThemeColors';
import getTerritoryFill from '@features/map/maplibre/territories/getTerritoryFill';
import usePageParams from '@features/params/usePageParams';
import { getColorGradientFunction } from '@features/transforms/coloring/getColorGradientFunction';

import { isTerritoryGroup } from '@entities/territory/TerritoryTypes';
import { EntityType } from '@entities/types/EntityTypes';

import { groupBy } from '@shared/lib/setUtils';

type Options = {
  drawableEntities: DrawableData[];
  getColor: ((ent: DrawableData) => string | undefined) | null;
  colors: MapThemeColors;
};

function useTerritoryContent({ drawableEntities, getColor, colors }: Options) {
  const { entType, colorGradient } = usePageParams();
  const { territories } = useDataContext();

  const entitiesByTerritory = useMemo(
    () => groupBy(drawableEntities, (ent) => getPlacedEntity(ent)?.ID ?? ent.ID),
    [drawableEntities],
  );
  const territoryIds = useMemo(
    () =>
      territories
        // Groups such as Africa [002] have no shape of their own.
        .filter((territory) => !isTerritoryGroup(territory.scope))
        .map((territory) => territory.ID),
    [territories],
  );

  const { primary, secondary, land } = colors;
  const territoryFill = useMemo(() => {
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

  return { territoryIds, territoryFill };
}

export default useTerritoryContent;
