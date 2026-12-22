import { act } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { GeoBounds } from '@features/map/maplibre/view/geoBounds';

import { createFakeMap } from './fakeMap';
import { renderCamera } from './renderCamera';

const africa: GeoBounds = { west: -20, south: -35, east: 55, north: 38 };
const africaForMapLibre = [
  [-20, -35],
  [55, 38],
];

// The projection arrives with the restyled map a moment after the setting changes, and both the
// world's size and the framing depend on it.
describe('useMapCamera switching to the globe', () => {
  it('waits for the globe before framing the entities again', () => {
    const fake = createFakeMap({ height: 500 });
    const hook = renderCamera(fake, africa);
    hook.update({ projection: 'globe' });
    expect(fake.mocks.fitBounds).toHaveBeenCalledTimes(1);

    fake.state.projection = 'globe';
    act(() => fake.fire('styledata'));
    expect(fake.state.minZoom).toBeCloseTo(1.497, 3);
    expect(fake.mocks.fitBounds).toHaveBeenCalledTimes(2);
    expect(fake.mocks.fitBounds).toHaveBeenLastCalledWith(
      africaForMapLibre,
      expect.objectContaining({ duration: 400 }),
    );
  });

  it('frames at once when the map loads already on the globe', () => {
    const fake = createFakeMap({ projection: 'globe' });
    renderCamera(fake, africa, 'globe');
    expect(fake.mocks.fitBounds).toHaveBeenCalledTimes(1);
  });

  it('shows the whole globe when no entity has coordinates', () => {
    const fake = createFakeMap({ height: 500, projection: 'globe' });
    renderCamera(fake, undefined, 'globe');
    expect(fake.mocks.easeTo).toHaveBeenCalledWith(
      expect.objectContaining({ center: [11, 15], duration: 0 }),
    );
  });

  it('stops waiting when switched back before the globe arrives', () => {
    const fake = createFakeMap();
    const hook = renderCamera(fake, africa);
    hook.update({ projection: 'globe' });
    hook.update({ projection: 'flat' });
    expect(fake.listenerCount('styledata')).toBe(0);
    expect(fake.mocks.fitBounds).toHaveBeenCalledTimes(1);
  });

  it('frames the flat map again when switched back from the globe', () => {
    const fake = createFakeMap({ projection: 'globe' });
    const hook = renderCamera(fake, africa, 'globe');
    hook.update({ projection: 'flat' });
    fake.state.projection = 'mercator';
    act(() => fake.fire('styledata'));
    expect(fake.mocks.fitBounds).toHaveBeenCalledTimes(2);
  });

  it('stops listening once unmounted', () => {
    const fake = createFakeMap();
    const hook = renderCamera(fake, africa);
    hook.update({ projection: 'globe' });
    hook.unmount();
    expect(fake.listenerCount('styledata')).toBe(0);
  });
});
