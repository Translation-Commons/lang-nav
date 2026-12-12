import type { LngLatBounds } from 'maplibre-gl';
import { describe, expect, it } from 'vitest';

import { fromMapLibreBounds, toMapLibreBounds } from '@features/map/maplibre/view/geoBounds';

describe('toMapLibreBounds', () => {
  it('gives MapLibre the south-west and north-east corners', () => {
    expect(toMapLibreBounds({ west: -20, south: -35, east: 55, north: 38 })).toEqual([
      [-20, -35],
      [55, 38],
    ]);
  });
});

describe('fromMapLibreBounds', () => {
  it('names the sides of the bounds MapLibre reports', () => {
    const reported = {
      getWest: () => -250,
      getSouth: () => -70,
      getEast: () => -70,
      getNorth: () => 70,
    } as LngLatBounds;
    expect(fromMapLibreBounds(reported)).toEqual({ west: -250, south: -70, east: -70, north: 70 });
  });
});
