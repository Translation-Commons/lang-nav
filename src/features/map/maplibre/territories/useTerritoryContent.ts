import { useMemo } from 'react';

import { useDataContext } from '@features/data/context/useDataContext';
import DrawableData from '@features/map/DrawableData';
import { getPlacedEntity } from '@features/map/maplibre/getEntityPosition';
import type { MapThemeColors } from '@features/map/maplibre/style/useMapThemeColors';
import useTerritoryFill from '@features/map/maplibre/territories/useTerritoryFill';
import useTerritoryLookup from '@features/map/maplibre/territories/useTerritoryLookup';

import { isTerritoryGroup } from '@entities/territory/TerritoryTypes';

import { groupBy } from '@shared/lib/setUtils';

type Options = {
  drawableEntities: DrawableData[];
  getColor: ((ent: DrawableData) => string | undefined) | null;
  colors: MapThemeColors;
};

function useTerritoryContent({ drawableEntities, getColor, colors }: Options) {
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
  const territoryFill = useTerritoryFill({ territoryIds, entitiesByTerritory, getColor, colors });
  const getTerritoryEntity = useTerritoryLookup(territories, entitiesByTerritory);

  return { territoryIds, territoryFill, getTerritoryEntity };
}

export default useTerritoryContent;
