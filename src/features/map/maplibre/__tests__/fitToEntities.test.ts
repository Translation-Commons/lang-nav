import { describe, expect, it } from 'vitest';

import fitToEntities from '@features/map/maplibre/view/fitToEntities';
import type { LngLatBounds } from '@features/map/maplibre/view/getEntityBounds';

import { createFakeMap } from './fakeMap';

const africa: LngLatBounds = [
  [-20, -35],
  [55, 38],
];

describe('fitToEntities', () => {
  it('frames the bounds with 7.5% padding and at most 8x past the world', () => {
    const fake = createFakeMap({ width: 1000, height: 400 });
    fake.state.minZoom = 1.2;
    fitToEntities(fake.map, africa, 400);
    expect(fake.mocks.fitBounds).toHaveBeenCalledWith(africa, {
      padding: { top: 30, bottom: 30, left: 75, right: 75 },
      maxZoom: 4.2,
      duration: 400,
    });
  });

  it('uses no padding, rather than NaN, on a map with no size', () => {
    const fake = createFakeMap({ width: 0, height: 0 });
    fitToEntities(fake.map, africa, 0);
    expect(fake.mocks.fitBounds).toHaveBeenCalledWith(
      africa,
      expect.objectContaining({ padding: { top: 0, bottom: 0, left: 0, right: 0 } }),
    );
  });
});
