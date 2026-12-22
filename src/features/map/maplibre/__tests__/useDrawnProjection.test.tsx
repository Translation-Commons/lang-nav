import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import useDrawnProjection from '@features/map/maplibre/projection/useDrawnProjection';
import { DEFAULT_MAP_SETTINGS, type MapProjection } from '@features/params/useStoredMapSettings';

const loadRobinsonProjection = vi.fn<() => Promise<boolean>>();
vi.mock('@features/map/maplibre/projection/loadRobinsonProjection', () => ({
  loadRobinsonProjection: () => loadRobinsonProjection(),
}));

const params = {
  mapSettings: { ...DEFAULT_MAP_SETTINGS },
  setMapSettings: vi.fn((update: { projection?: MapProjection }) => {
    params.mapSettings = { ...params.mapSettings, ...update };
  }),
};
vi.mock('@features/params/usePageParams', () => ({ default: () => params }));

function renderDrawnProjection(projection: MapProjection) {
  params.mapSettings = { ...DEFAULT_MAP_SETTINGS, projection };
  return renderHook(() => useDrawnProjection('main'));
}

describe('useDrawnProjection', () => {
  beforeEach(() => {
    loadRobinsonProjection.mockReset().mockResolvedValue(true);
    params.setMapSettings.mockClear();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it.each(['flat', 'globe'] as const)('draws %s straight away, loading nothing', (projection) => {
    const { result } = renderDrawnProjection(projection);
    expect(result.current.drawn).toBe(projection);
    expect(loadRobinsonProjection).not.toHaveBeenCalled();
  });

  it('draws nothing until Robinson is registered, then Robinson', async () => {
    const { result } = renderDrawnProjection('robinson');
    expect(result.current.drawn).toBeUndefined();
    await waitFor(() => expect(result.current.drawn).toBe('robinson'));
  });

  it('draws flat when Robinson cannot be registered', async () => {
    loadRobinsonProjection.mockResolvedValue(false);
    const { result } = renderDrawnProjection('robinson');
    await waitFor(() => expect(result.current.drawn).toBe('flat'));
  });

  // Unmounting the map to wait would lose its camera, so it keeps what it drew.
  it('keeps drawing the old projection while Robinson loads', async () => {
    let finishLoading: (isRegistered: boolean) => void = () => {};
    loadRobinsonProjection.mockReturnValue(new Promise((resolve) => (finishLoading = resolve)));
    const { result, rerender } = renderDrawnProjection('globe');

    act(() => result.current.choose('robinson'));
    rerender();
    expect(result.current.drawn).toBe('globe');

    await act(async () => finishLoading(true));
    expect(result.current.drawn).toBe('robinson');
  });

  it('switches away from Robinson at once', async () => {
    const { result, rerender } = renderDrawnProjection('robinson');
    await waitFor(() => expect(result.current.drawn).toBe('robinson'));

    act(() => result.current.choose('globe'));
    rerender();
    expect(result.current.drawn).toBe('globe');
    expect(params.setMapSettings).toHaveBeenCalledWith({ projection: 'globe' });
  });

  // The choice stays Robinson, so a passing failure doesn't lose it.
  it('draws flat with a [map] warning when Robinson fails while drawing', async () => {
    const { result } = renderDrawnProjection('robinson');
    await waitFor(() => expect(result.current.drawn).toBe('robinson'));
    const error = new Error('Not a Robinson definition');

    act(() => result.current.onRobinsonFailed(error));
    expect(result.current.drawn).toBe('flat');
    expect(params.mapSettings.projection).toBe('robinson');
    expect(console.warn).toHaveBeenCalledWith(
      '[map]',
      'main',
      'Robinson failed while drawing, so the map is flat',
      error,
    );
  });

  it('tries Robinson again when it is chosen again after a failure', async () => {
    const { result } = renderDrawnProjection('robinson');
    await waitFor(() => expect(result.current.drawn).toBe('robinson'));
    act(() => result.current.onRobinsonFailed(new Error('worker')));

    act(() => result.current.choose('robinson'));
    await waitFor(() => expect(result.current.drawn).toBe('robinson'));
    expect(loadRobinsonProjection).toHaveBeenCalledTimes(2);
  });

  it('ignores a registration that finishes after another projection was chosen', async () => {
    let finishLoading: (isRegistered: boolean) => void = () => {};
    loadRobinsonProjection.mockReturnValue(new Promise((resolve) => (finishLoading = resolve)));
    const { result, rerender } = renderDrawnProjection('robinson');

    act(() => result.current.choose('globe'));
    rerender();
    await act(async () => finishLoading(true));
    expect(result.current.drawn).toBe('globe');
  });
});
