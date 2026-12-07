import { useCallback, useMemo } from 'react';

import DrawableData from '@features/map/DrawableData';
import type { FeatureEntity } from '@features/map/maplibre/FeatureEntity';
import usePageParams from '@features/params/usePageParams';

import { TerritoryData } from '@entities/territory/TerritoryTypes';
import { EntityType } from '@entities/types/EntityTypes';

function useTerritoryLookup(
  territories: TerritoryData[],
  entitiesByTerritory: Record<string, DrawableData[]>,
) {
  const { entType } = usePageParams();
  const territoriesById = useMemo(
    () => new Map(territories.map((territory) => [territory.ID, territory])),
    [territories],
  );

  return useCallback(
    (territoryId: string): FeatureEntity | undefined => {
      const territory = territoriesById.get(territoryId);
      if (!territory) return undefined;
      const shownEntity = entitiesByTerritory[territoryId]?.[0];
      // In the locale view a country without a matching locale has no data of its own to show.
      return {
        ent: shownEntity ?? territory,
        showData: entType !== EntityType.Locale || !!shownEntity,
      };
    },
    [territoriesById, entitiesByTerritory, entType],
  );
}

export default useTerritoryLookup;
