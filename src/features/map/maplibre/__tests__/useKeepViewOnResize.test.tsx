import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import useKeepViewOnResize from '@features/map/maplibre/view/useKeepViewOnResize';

import { createFakeMap } from './fakeMap';

function renderResize(fake: ReturnType<typeof createFakeMap>, onSized = vi.fn()) {
  const hook = renderHook(() => useKeepViewOnResize(fake.map, onSized));
  return { ...hook, onSized };
}

function resizeTo(fake: ReturnType<typeof createFakeMap>, width: number) {
  fake.setSize(width);
  act(() => fake.fire('resize'));
}

describe('useKeepViewOnResize', () => {
  it('zooms with the width so the same area stays in view', () => {
    const fake = createFakeMap({ width: 1000 });
    fake.state.zoom = 3;
    renderResize(fake);
    resizeTo(fake, 500);
    expect(fake.mocks.setZoom).toHaveBeenCalledWith(2);
  });

  it('keeps showing the whole world when it was showing it', () => {
    const fake = createFakeMap({ width: 1000, worldZoom: 1 });
    fake.state.zoom = 1;
    fake.state.minZoom = 1;
    renderResize(fake);
    resizeTo(fake, 500);
    expect(fake.mocks.setZoom).not.toHaveBeenCalled();
    expect(fake.mocks.easeTo).toHaveBeenCalledWith(expect.objectContaining({ duration: 0 }));
  });

  it('ignores a resize to no width', () => {
    const fake = createFakeMap({ width: 1000 });
    renderResize(fake);
    resizeTo(fake, 0);
    expect(fake.mocks.setMinZoom).not.toHaveBeenCalled();
    expect(fake.mocks.setZoom).not.toHaveBeenCalled();
  });

  it('ignores a resize that keeps the width', () => {
    const fake = createFakeMap({ width: 1000 });
    renderResize(fake);
    resizeTo(fake, 1000);
    expect(fake.mocks.setZoom).not.toHaveBeenCalled();
  });

  it('only updates the limits while an animation is running, and catches up later', () => {
    const fake = createFakeMap({ width: 1000 });
    fake.state.zoom = 3;
    renderResize(fake);
    fake.state.isMoving = true;
    resizeTo(fake, 500);
    expect(fake.mocks.setMinZoom).toHaveBeenCalled();
    expect(fake.mocks.setZoom).not.toHaveBeenCalled();

    fake.state.isMoving = false;
    resizeTo(fake, 250);
    expect(fake.mocks.setZoom).toHaveBeenCalledWith(1);
  });

  it('says straight away when the map already has a width', () => {
    const { onSized } = renderResize(createFakeMap({ width: 1000 }));
    expect(onSized).toHaveBeenCalledTimes(1);
  });

  // Log2(width / 0) would send the zoom to infinity.
  it('leaves the camera alone and says when a map with no width gets one', () => {
    const fake = createFakeMap({ width: 0, worldZoom: 1 });
    fake.state.zoom = 3;
    const { onSized } = renderResize(fake);
    expect(onSized).not.toHaveBeenCalled();
    resizeTo(fake, 800);
    expect(fake.mocks.setZoom).not.toHaveBeenCalled();
    expect(onSized).toHaveBeenCalledTimes(1);
  });

  it('stops listening when unmounted', () => {
    const fake = createFakeMap();
    const { unmount } = renderResize(fake);
    expect(fake.listenerCount('resize')).toBe(1);
    unmount();
    expect(fake.listenerCount('resize')).toBe(0);
  });

  it('does nothing without a map', () => {
    expect(() => renderHook(() => useKeepViewOnResize(undefined, vi.fn()))).not.toThrow();
  });
});
