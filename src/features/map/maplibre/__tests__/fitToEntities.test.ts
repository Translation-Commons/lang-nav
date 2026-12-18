import { describe, expect, it } from 'vitest';

import fitToEntities from '@features/map/maplibre/view/fitToEntities';
import type { GeoBounds } from '@features/map/maplibre/view/geoBounds';

import { createFakeMap } from './fakeMap';

const africa: GeoBounds = { west: -20, south: -35, east: 55, north: 38 };

const aroundTheWorld: GeoBounds = { west: -170, south: -50, east: 170, north: 70 };

const africaForMapLibre = [
  [-20, -35],
  [55, 38],
];

describe('fitToEntities', () => {
  it('frames the bounds with 7.5% padding and at most 8x past the world', () => {
    const fake = createFakeMap({ width: 1000, height: 400 });
    fake.state.minZoom = 1.2;
    fitToEntities(fake.map, africa, 400);
    expect(fake.mocks.fitBounds).toHaveBeenCalledWith(africaForMapLibre, {
      padding: { top: 30, bottom: 30, left: 75, right: 75 },
      maxZoom: 4.2,
      duration: 400,
    });
  });

  it('uses no padding, rather than NaN, on a map with no size', () => {
    const fake = createFakeMap({ width: 0, height: 0 });
    fitToEntities(fake.map, africa, 0);
    expect(fake.mocks.fitBounds).toHaveBeenCalledWith(
      africaForMapLibre,
      expect.objectContaining({ padding: { top: 0, bottom: 0, left: 0, right: 0 } }),
    );
  });

  it('frames results that fit on one side of the globe', () => {
    const fake = createFakeMap({ projection: 'globe' });
    fitToEntities(fake.map, africa, 400);
    expect(fake.mocks.fitBounds).toHaveBeenCalledWith(africaForMapLibre, expect.anything());
  });

  // A globe shows one side of the world, so fitting results all around it would zoom right out.
  it('shows the whole globe when results spread more than 150° around it', () => {
    const fake = createFakeMap({ height: 500, projection: 'globe' });
    fitToEntities(fake.map, aroundTheWorld, 400);
    expect(fake.mocks.fitBounds).not.toHaveBeenCalled();
    expect(fake.mocks.easeTo).toHaveBeenCalledWith(
      expect.objectContaining({ center: [11, 15], duration: 400 }),
    );
  });

  it('still frames results all around the world on a flat map', () => {
    const fake = createFakeMap();
    fitToEntities(fake.map, aroundTheWorld, 400);
    expect(fake.mocks.fitBounds).toHaveBeenCalledWith(
      [
        [-170, -50],
        [170, 70],
      ],
      expect.anything(),
    );
  });
});
