import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { GeoBounds } from '@features/map/maplibre/view/geoBounds';
import useMapCamera from '@features/map/maplibre/view/useMapCamera';

import { createFakeMap } from './fakeMap';
import { renderCamera } from './renderCamera';

const africa: GeoBounds = { west: -20, south: -35, east: 55, north: 38 };
const asia: GeoBounds = { west: 60, south: 0, east: 140, north: 50 };
const africaForMapLibre = [
  [-20, -35],
  [55, 38],
];

describe('useMapCamera loading', () => {
  it('shows the whole world at once and turns off rotation', () => {
    const fake = createFakeMap({ worldZoom: 1.3 });
    renderCamera(fake);
    expect(fake.mocks.setMinZoom).toHaveBeenCalledWith(1.3);
    expect(fake.mocks.easeTo).toHaveBeenCalledWith(expect.objectContaining({ duration: 0 }));
    expect(fake.mocks.touchZoomRotate.disableRotation).toHaveBeenCalled();
    expect(fake.mocks.keyboard.disableRotation).toHaveBeenCalled();
  });

  it('fits the entities straight away, with no animation, once loaded', () => {
    const fake = createFakeMap();
    renderCamera(fake, africa);
    expect(fake.mocks.fitBounds).toHaveBeenCalledTimes(1);
    expect(fake.mocks.fitBounds).toHaveBeenCalledWith(
      africaForMapLibre,
      expect.objectContaining({ duration: 0 }),
    );
  });
});

// Before supplemental data loads, or when filters match nothing, no entity has
// coordinates.
describe('useMapCamera with no coordinates', () => {
  it('stays on the whole world and fits once coordinates arrive', () => {
    const fake = createFakeMap();
    const hook = renderCamera(fake, undefined);
    expect(fake.mocks.fitBounds).not.toHaveBeenCalled();
    expect(fake.mocks.easeTo).toHaveBeenCalledWith(expect.objectContaining({ duration: 0 }));

    hook.update({ entityBounds: africa });
    expect(fake.mocks.easeTo.mock.invocationCallOrder[0]).toBeLessThan(
      fake.mocks.fitBounds.mock.invocationCallOrder[0],
    );
    // The first fit is instant even when the coordinates come after the map has loaded.
    expect(fake.mocks.fitBounds).toHaveBeenCalledWith(
      africaForMapLibre,
      expect.objectContaining({ duration: 0 }),
    );
  });

  it('goes back to the whole world when the entities lose their coordinates', () => {
    const fake = createFakeMap();
    const hook = renderCamera(fake, africa);
    fake.mocks.easeTo.mockClear();

    hook.update({ entityBounds: undefined });
    expect(fake.mocks.easeTo).toHaveBeenCalledWith(expect.objectContaining({ duration: 300 }));
  });
});

describe('useMapCamera refitting', () => {
  it('does not fit again when rerendered with equal bounds', () => {
    const fake = createFakeMap();
    const hook = renderCamera(fake, africa);
    hook.update({
      entityBounds: { west: -20, south: -35, east: 55, north: 38 },
    });
    expect(fake.mocks.fitBounds).toHaveBeenCalledTimes(1);
  });

  it('ignores differences too small to see', () => {
    const fake = createFakeMap();
    const hook = renderCamera(fake, africa);
    hook.update({
      entityBounds: { west: -20.001, south: -35, east: 55, north: 38.004 },
    });
    expect(fake.mocks.fitBounds).toHaveBeenCalledTimes(1);
  });

  it('animates to new bounds', () => {
    const fake = createFakeMap();
    const hook = renderCamera(fake, africa);
    hook.update({ entityBounds: asia });
    expect(fake.mocks.fitBounds).toHaveBeenLastCalledWith(
      [
        [60, 0],
        [140, 50],
      ],
      expect.objectContaining({ duration: 400 }),
    );
  });
});

// The details panel can mount the map before it has been laid out.
describe('useMapCamera on a map with no size', () => {
  it('waits for a size, then shows the world and fits the entities', () => {
    const fake = createFakeMap({ width: 0, height: 0, worldZoom: undefined });
    renderCamera(fake, africa);
    expect(fake.mocks.fitBounds).not.toHaveBeenCalled();

    fake.setSize(800, 400);
    fake.mocks.cameraForBounds.mockReturnValue({ center: [11, 10], zoom: 1 });
    act(() => fake.fire('resize'));
    expect(fake.mocks.setMinZoom).toHaveBeenLastCalledWith(1);
    expect(fake.mocks.fitBounds).toHaveBeenCalledWith(
      africaForMapLibre,
      expect.objectContaining({ duration: 0 }),
    );
  });
});

// The map can be laid out after it loads but before the resize listener is added, so that
// resize is never heard.
describe('useMapCamera on a map that got its size while loading', () => {
  it('fits the entities without waiting for another resize', () => {
    const fake = createFakeMap({ width: 800, height: 400 });
    let isLaidOut = false;
    Object.defineProperty(fake.container, 'clientWidth', {
      get: () => (isLaidOut ? 800 : 0),
      configurable: true,
    });
    const hook = renderHook(() => useMapCamera(africa, 'flat'));
    act(() => {
      hook.result.current.onLoad(fake.map);
      isLaidOut = true;
    });
    expect(fake.mocks.fitBounds).toHaveBeenCalledWith(
      africaForMapLibre,
      expect.objectContaining({ duration: 0 }),
    );
  });
});

describe('useMapCamera buttons', () => {
  it('zooms in and out by 1.5x', () => {
    const fake = createFakeMap();
    const { result } = renderCamera(fake);
    fake.state.zoom = 2;
    result.current.buttons.zoomIn();
    expect(fake.mocks.zoomTo).toHaveBeenLastCalledWith(2 + Math.log2(1.5), { duration: 300 });
    result.current.buttons.zoomOut();
    expect(fake.mocks.zoomTo).toHaveBeenLastCalledWith(2 - Math.log2(1.5), { duration: 300 });
  });

  it('resets to the whole world', () => {
    const fake = createFakeMap({ worldZoom: 1.3 });
    const { result } = renderCamera(fake);
    result.current.buttons.resetView();
    expect(fake.mocks.easeTo).toHaveBeenLastCalledWith({
      center: [11, 10],
      zoom: 1.3,
      duration: 300,
    });
  });

  it('does nothing before the map has loaded', () => {
    const { result } = renderHook(() => useMapCamera(undefined, 'flat'));
    expect(() => {
      result.current.buttons.zoomIn();
      result.current.buttons.zoomOut();
      result.current.buttons.resetView();
    }).not.toThrow();
  });
});
