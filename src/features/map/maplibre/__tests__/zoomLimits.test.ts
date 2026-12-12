import { describe, expect, it } from 'vitest';

import {
  applyZoomLimits,
  getWorldCamera,
  isGlobe,
  showWholeWorld,
} from '@features/map/maplibre/view/zoomLimits';

import { createFakeMap } from './fakeMap';

describe('getWorldCamera', () => {
  it('frames the inhabited world', () => {
    const fake = createFakeMap({ worldZoom: 1.3 });
    expect(getWorldCamera(fake.map)).toEqual({ center: [11, 10], zoom: 1.3 });
    expect(fake.mocks.cameraForBounds).toHaveBeenCalledWith([
      [-169, -56],
      [191, 76],
    ]);
  });

  it('returns an empty camera when the world cannot fit', () => {
    const fake = createFakeMap({ width: 0, height: 0, worldZoom: undefined });
    expect(getWorldCamera(fake.map)).toEqual({});
  });
});

// At zoom z the globe is 512 * 2^z / π pixels across, and it takes up 92% of the map's height.
describe('getWorldCamera on a globe', () => {
  it('fits the whole globe to the height, facing Africa and Europe', () => {
    const fake = createFakeMap({ height: 500, projection: 'globe' });
    const camera = getWorldCamera(fake.map);
    expect(camera.center).toEqual([11, 15]);
    // log2(500 * 0.92 * π / 512)
    expect(camera.zoom).toBeCloseTo(1.497, 3);
    expect(fake.mocks.cameraForBounds).not.toHaveBeenCalled();
  });

  it('stops zooming out at the whole globe', () => {
    const fake = createFakeMap({ height: 500, projection: 'globe' });
    applyZoomLimits(fake.map);
    expect(fake.state.minZoom).toBeCloseTo(1.497, 3);
  });

  // A map in a closed drawer has no height yet, and log2(0) is -Infinity.
  it('keeps finite limits on a globe with no size yet', () => {
    const fake = createFakeMap({ width: 0, height: 0, projection: 'globe' });
    applyZoomLimits(fake.map);
    expect([fake.state.minZoom, fake.state.maxZoom]).toEqual([-2, 2]);
  });
});

describe('isGlobe', () => {
  it('says whether the style has reached the globe', () => {
    expect(isGlobe(createFakeMap({ projection: 'globe' }).map)).toBe(true);
    expect(isGlobe(createFakeMap().map)).toBe(false);
  });
});

describe('applyZoomLimits', () => {
  it('stops zooming out at the whole world and allows 16x in', () => {
    const fake = createFakeMap({ worldZoom: 1.3 });
    applyZoomLimits(fake.map);
    expect(fake.mocks.setMinZoom).toHaveBeenCalledWith(1.3);
    expect(fake.mocks.setMaxZoom).toHaveBeenCalledWith(5.3);
  });

  // A map in a closed drawer or hidden tab has no size yet.
  it('keeps finite limits when the map has no size yet', () => {
    const fake = createFakeMap({ width: 0, height: 0, worldZoom: undefined });
    applyZoomLimits(fake.map);
    expect(fake.mocks.setMinZoom).toHaveBeenCalledWith(-2);
    expect(fake.mocks.setMaxZoom).toHaveBeenCalledWith(2);
  });

  it('falls back to the lowest zoom when the world zoom is NaN', () => {
    const fake = createFakeMap({ worldZoom: NaN });
    applyZoomLimits(fake.map);
    expect(fake.mocks.setMinZoom).toHaveBeenCalledWith(-2);
    expect(fake.mocks.setMaxZoom).toHaveBeenCalledWith(2);
  });

  it('never sets a minimum below what MapLibre accepts', () => {
    const fake = createFakeMap({ worldZoom: -3.5 });
    applyZoomLimits(fake.map);
    expect(fake.mocks.setMinZoom).toHaveBeenCalledWith(-2);
  });
});

// MapLibre throws when a new minimum is above the current maximum, or the reverse.
describe('applyZoomLimits on a resized map', () => {
  it('raises both limits past the old maximum without throwing', () => {
    const fake = createFakeMap({ worldZoom: 2.5 });
    fake.state.minZoom = -2;
    fake.state.maxZoom = 2;
    expect(() => applyZoomLimits(fake.map)).not.toThrow();
    expect([fake.state.minZoom, fake.state.maxZoom]).toEqual([2.5, 6.5]);
  });

  it('lowers both limits below the old minimum without throwing', () => {
    const fake = createFakeMap({ worldZoom: -1 });
    fake.state.minZoom = 4;
    fake.state.maxZoom = 8;
    expect(() => applyZoomLimits(fake.map)).not.toThrow();
    expect([fake.state.minZoom, fake.state.maxZoom]).toEqual([-1, 3]);
  });
});

describe('showWholeWorld', () => {
  it('moves to the world camera over the given time', () => {
    const fake = createFakeMap({ worldZoom: 1.3 });
    showWholeWorld(fake.map, 300);
    expect(fake.mocks.easeTo).toHaveBeenCalledWith({ center: [11, 10], zoom: 1.3, duration: 300 });
  });
});
