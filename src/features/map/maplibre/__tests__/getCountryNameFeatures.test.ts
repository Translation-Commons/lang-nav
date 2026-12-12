import { describe, expect, it } from 'vitest';

import getCountryNameFeatures from '@features/map/maplibre/labels/getCountryNameFeatures';

import { TerritoryScope } from '@entities/territory/TerritoryTypes';

import { makeTerritory } from './mapTestEntities';

function getNamedIds(territories: Parameters<typeof getCountryNameFeatures>[0]) {
  return getCountryNameFeatures(territories).features.map(({ properties }) => properties.id);
}

describe('getCountryNameFeatures', () => {
  const placed = { latitude: 10, longitude: 20 };

  it('names countries and dependencies', () => {
    expect(
      getNamedIds([
        makeTerritory('FR', { ...placed, scope: TerritoryScope.Country }),
        makeTerritory('GL', { ...placed, scope: TerritoryScope.Dependency }),
      ]),
    ).toEqual(['FR', 'GL']);
  });

  it('skips regions, which have no single place to name', () => {
    expect(
      getNamedIds([makeTerritory('419', { ...placed, scope: TerritoryScope.Region })]),
    ).toEqual([]);
  });

  it('skips a territory whose scope is unknown', () => {
    expect(getNamedIds([makeTerritory('XX', { ...placed, scope: undefined })])).toEqual([]);
  });

  it('skips a country with no coordinates yet', () => {
    expect(getNamedIds([makeTerritory('FR', { longitude: 20 })])).toEqual([]);
    expect(getNamedIds([makeTerritory('FR', { latitude: 10 })])).toEqual([]);
  });

  // 0,0 is how missing coordinates are stored, the same rule the dots follow.
  it('skips a country placed at 0,0', () => {
    expect(getNamedIds([makeTerritory('XX', { latitude: 0, longitude: 0 })])).toEqual([]);
  });

  it('names a country beside its dot when it lies just west of the date line', () => {
    const [feature] = getCountryNameFeatures([
      makeTerritory('WS', { latitude: -13.8, longitude: -172 }),
    ]).features;
    expect(feature.geometry.coordinates).toEqual([188, -13.8]);
  });

  it('places the name at the longitude and latitude, in that order', () => {
    const [feature] = getCountryNameFeatures([makeTerritory('FR', placed)]).features;
    expect(feature.geometry).toEqual({ type: 'Point', coordinates: [20, 10] });
  });

  it('carries the display name and the population that ranks it', () => {
    const territory = { ...makeTerritory('FR', placed), nameDisplay: 'France' };
    territory.pop = { overall: 68_000_000 };
    const [feature] = getCountryNameFeatures([territory]).features;
    expect(feature.properties).toEqual({ id: 'FR', name: 'France', population: 68_000_000 });
  });
});
