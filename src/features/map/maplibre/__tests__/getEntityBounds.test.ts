import { describe, expect, it } from 'vitest';

import getEntityBounds from '@features/map/maplibre/view/getEntityBounds';

import { makeTerritory } from './mapTestEntities';

describe('getEntityBounds', () => {
  it('is undefined when there are no entities', () => {
    expect(getEntityBounds([])).toBeUndefined();
  });

  it('is undefined when no entity has coordinates', () => {
    expect(getEntityBounds([makeTerritory('XX'), makeTerritory('YY')])).toBeUndefined();
  });

  it('spans every placed entity', () => {
    const bounds = getEntityBounds([
      makeTerritory('A', { latitude: 10, longitude: -20 }),
      makeTerritory('B', { latitude: -5, longitude: 30 }),
      makeTerritory('C'),
    ]);
    expect(bounds).toEqual({ west: -20, south: -5, east: 30, north: 10 });
  });

  it('adds room around large countries so they are not cut off', () => {
    const bounds = getEntityBounds([
      makeTerritory('BR', { latitude: -10, longitude: -55, landArea: 8_500_000 }),
    ]);
    const margin = 8_500_000 ** 0.5 / 100;
    expect(bounds).toEqual({
      west: -55 - margin,
      south: -10 - margin,
      east: -55 + margin,
      north: -10 + margin,
    });
  });

  it('stays within the latitudes the map can show', () => {
    const bounds = getEntityBounds([
      makeTerritory('AQ', { latitude: -80, longitude: 0.5, landArea: 14_000_000 }),
    ]);
    expect(bounds?.south).toBe(-85);
  });

  it('keeps south below north when every place is beyond the latitudes the map can show', () => {
    const bounds = getEntityBounds([makeTerritory('XX', { latitude: 87, longitude: 10 })]);
    expect(bounds).toEqual({ west: 10, south: 85, east: 10, north: 85 });
  });
});
