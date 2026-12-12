import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import useMapDebugging from '@features/map/maplibre/debug/useMapDebugging';

import { createFakeMap } from './fakeMap';

const shapes = {
  type: 'FeatureCollection',
  features: [{ properties: { iso: 'FR' } }, { properties: { iso: 'DE' } }, { properties: {} }],
};

describe('useMapDebugging', () => {
  afterEach(() => vi.restoreAllMocks());

  it('reads which countries have a shape once the map loads', async () => {
    const { result } = renderHook(() => useMapDebugging('main'));
    act(() => result.current.onLoad(createFakeMap({ countryShapes: Promise.resolve(shapes) }).map));
    await waitFor(() => expect(result.current.shapeIds).toEqual(new Set(['FR', 'DE'])));
  });

  it('knows no shapes for a map without the countries source', () => {
    const { result } = renderHook(() => useMapDebugging('main'));
    act(() => result.current.onLoad(createFakeMap().map));
    expect(result.current.shapeIds).toBeUndefined();
  });

  it('warns when the shapes cannot be read', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const error = new Error('gone');
    const { result } = renderHook(() => useMapDebugging('details'));
    act(() => result.current.onLoad(createFakeMap({ countryShapes: Promise.reject(error) }).map));
    await waitFor(() =>
      expect(warn).toHaveBeenCalledWith(
        '[map]',
        'details',
        'could not read the country shapes',
        error,
      ),
    );
  });

  // Tests run as a dev build, so the handle is set here; the production build leaves it out.
  it('exposes the map as window.__langNavMap in development until the map is removed', () => {
    const fake = createFakeMap();
    const { result } = renderHook(() => useMapDebugging('main'));
    act(() => result.current.onLoad(fake.map));
    expect(window.__langNavMap).toBe(fake.map);
    fake.fire('remove');
    expect(window.__langNavMap).toBeUndefined();
  });

  it("leaves another map's handle alone when it is removed", () => {
    const first = createFakeMap();
    const second = createFakeMap();
    const { result } = renderHook(() => useMapDebugging('main'));
    act(() => result.current.onLoad(first.map));
    act(() => result.current.onLoad(second.map));
    first.fire('remove');
    expect(window.__langNavMap).toBe(second.map);
    second.fire('remove');
  });
});
