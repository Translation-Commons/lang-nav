import type { FeatureCollection, Point } from 'geojson';

import getEntityPosition from '@features/map/maplibre/getEntityPosition';

import { TerritoryData, TerritoryScope } from '@entities/territory/TerritoryTypes';

export type CountryNameFeatures = FeatureCollection<
  Point,
  { id: string; name: string; population: number }
>;

const NAMED_SCOPES = [TerritoryScope.Country, TerritoryScope.Dependency];

function getCountryNameFeatures(territories: TerritoryData[]): CountryNameFeatures {
  return {
    type: 'FeatureCollection',
    features: territories.flatMap((territory) => {
      const position = getEntityPosition(territory);
      if (!NAMED_SCOPES.includes(territory.scope) || !position) return [];
      const { ID, nameDisplay, pop } = territory;
      return [
        {
          type: 'Feature' as const,
          geometry: { type: 'Point' as const, coordinates: position },
          properties: { id: ID, name: nameDisplay, population: pop.overall },
        },
      ];
    }),
  };
}

export default getCountryNameFeatures;
