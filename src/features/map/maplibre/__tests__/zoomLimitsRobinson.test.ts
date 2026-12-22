import { describe, expect, it } from 'vitest';

import {
  applyZoomLimits,
  getWorldCamera,
  isRobinson,
  ROBINSON_MAX_BOUNDS,
} from '@features/map/maplibre/view/zoomLimits';

import { createFakeMap } from './fakeMap';

// MapLibre caps a latitude limit at ±85°, the widest it allows.
const ROBINSON_LIMIT = [
  [-169, -85],
  [191, 85],
];

describe('zoom limits in Robinson', () => {
  it('knows a map drawn in Robinson', () => {
    expect(isRobinson(createFakeMap({ projection: 'custom:robinson' }).map)).toBe(true);
    expect(isRobinson(createFakeMap({ projection: 'mercator' }).map)).toBe(false);
  });

  // Without a limit the view can be dragged until half of it is past the world's edge.
  it('keeps the view inside the world', () => {
    const fake = createFakeMap({ projection: 'custom:robinson' });
    applyZoomLimits(fake.map);
    expect(ROBINSON_MAX_BOUNDS).toEqual(ROBINSON_LIMIT);
    expect(fake.mocks.setMaxBounds).toHaveBeenCalledWith(ROBINSON_LIMIT);
  });

  it('lets the map zoom out until the limit fits', () => {
    const fake = createFakeMap({ projection: 'custom:robinson', worldZoom: 0.9 });
    applyZoomLimits(fake.map);
    expect(fake.mocks.cameraForBounds).toHaveBeenCalledWith(ROBINSON_LIMIT);
    expect(fake.state.minZoom).toBe(0.9);
  });

  it('still opens on the inhabited world, like the flat map', () => {
    const fake = createFakeMap({ projection: 'custom:robinson', worldZoom: 1.2 });
    expect(getWorldCamera(fake.map)).toEqual({ center: [11, 10], zoom: 1.2 });
    expect(fake.mocks.cameraForBounds).toHaveBeenLastCalledWith([
      [-169, -56],
      [191, 76],
    ]);
  });

  it.each(['mercator', 'globe'] as const)('lifts the limit on the %s map', (projection) => {
    const fake = createFakeMap({ projection: 'custom:robinson' });
    applyZoomLimits(fake.map);
    fake.state.projection = projection;
    applyZoomLimits(fake.map);
    expect(fake.state.maxBounds).toBeNull();
  });

  it('sets the limit only when it changes', () => {
    const fake = createFakeMap({ projection: 'custom:robinson' });
    applyZoomLimits(fake.map);
    applyZoomLimits(fake.map);
    expect(fake.mocks.setMaxBounds).toHaveBeenCalledTimes(1);
  });

  it('never sets a limit on a flat map', () => {
    const fake = createFakeMap();
    applyZoomLimits(fake.map);
    expect(fake.mocks.setMaxBounds).not.toHaveBeenCalled();
  });
});
