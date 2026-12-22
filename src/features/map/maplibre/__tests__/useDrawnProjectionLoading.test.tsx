import { act, renderHook } from '@testing-library/react';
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

// Robinson's download, held until the test finishes it.
let finishLoading: (isRegistered: boolean) => void = () => {};

function renderDrawnProjection(projection: MapProjection) {
  params.mapSettings = { ...DEFAULT_MAP_SETTINGS, projection };
  return renderHook(() => useDrawnProjection('main'));
}

describe('useDrawnProjection while Robinson loads', () => {
  beforeEach(() => {
    loadRobinsonProjection
      .mockReset()
      .mockImplementation(() => new Promise((resolve) => (finishLoading = resolve)));
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it.each(['flat', 'globe'] as const)('is not loading when %s is drawn', (projection) => {
    expect(renderDrawnProjection(projection).result.current.isRobinsonLoading).toBe(false);
  });

  it('is loading from the first draw when Robinson is stored, until it is ready', async () => {
    const { result } = renderDrawnProjection('robinson');
    expect(result.current.isRobinsonLoading).toBe(true);
    await act(async () => finishLoading(true));
    expect(result.current.isRobinsonLoading).toBe(false);
  });

  it('is loading after Robinson is chosen, and not once it fails', async () => {
    const { result, rerender } = renderDrawnProjection('globe');
    act(() => result.current.choose('robinson'));
    rerender();
    expect(result.current.isRobinsonLoading).toBe(true);

    await act(async () => finishLoading(false));
    expect(result.current.isRobinsonLoading).toBe(false);
    expect(result.current.drawn).toBe('flat');
  });

  it('stops loading when another projection is chosen mid-load', () => {
    const { result, rerender } = renderDrawnProjection('robinson');
    act(() => result.current.choose('flat'));
    rerender();
    expect(result.current.isRobinsonLoading).toBe(false);
  });

  it('is loading again when Robinson is chosen again after a failure', async () => {
    const { result, rerender } = renderDrawnProjection('robinson');
    await act(async () => finishLoading(false));

    act(() => result.current.choose('robinson'));
    rerender();
    expect(result.current.isRobinsonLoading).toBe(true);
  });

  it('is not loading once Robinson fails while drawing', async () => {
    const { result } = renderDrawnProjection('robinson');
    await act(async () => finishLoading(true));
    act(() => result.current.onRobinsonFailed(new Error('worker')));
    expect(result.current.isRobinsonLoading).toBe(false);
  });
});
