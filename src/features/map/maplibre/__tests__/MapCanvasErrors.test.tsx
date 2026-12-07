import { act, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createFakeMap } from './fakeMap';
import { renderedMap } from './mapLayerStubs';
import { renderMapCanvas } from './renderMapCanvas';

vi.mock('@features/map/maplibre/style/setUpMapLibre', () => ({}));
vi.mock('react-map-gl/maplibre', async () => (await import('./mapLayerStubs')).mapLayerStubs);

const WEBGL_MESSAGE =
  "This map needs WebGL, which isn't working in this browser right now. Try reloading the page or turning on hardware acceleration.";

function loadMap() {
  const fake = createFakeMap();
  act(() => renderedMap.props?.onLoad({ target: fake.map }));
  return fake;
}

// Only the [map] lines; React also logs the error a boundary catches.
function mapLogs() {
  return vi.mocked(console.error).mock.calls.filter(([first]) => first === '[map]');
}

describe('MapCanvas errors', () => {
  beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}));
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('logs nothing while the map works', () => {
    renderMapCanvas();
    loadMap();
    expect(console.error).not.toHaveBeenCalled();
  });

  // React-map-gl reports a map that couldn't be created through onError, with
  // no map as the target, rather than throwing.
  it('logs and shows the WebGL message when the map cannot be created', () => {
    renderMapCanvas();
    const error = new Error('WebGL2 is required to display this map.');
    act(() => renderedMap.props?.onError({ target: null, error }));
    expect(screen.getByRole('alert')).toHaveTextContent(WEBGL_MESSAGE);
    expect(screen.queryByTestId('map')).not.toBeInTheDocument();
    expect(mapLogs()).toEqual([['[map]', 'details', 'could not create the map', error]]);
  });

  // MapLibre reports a lost WebGL context it couldn't restore through the map's own error event,
  // so this one has a target.
  it('logs and shows the WebGL message when WebGL cannot be restored', () => {
    renderMapCanvas({ mapName: 'main' });
    const error = new Error('WebGL2 is required to display this map.');
    error.name = 'GPUInitializationError';
    act(() => renderedMap.props?.onError({ target: createFakeMap().map, error }));
    expect(screen.getByRole('alert')).toHaveTextContent(WEBGL_MESSAGE);
    expect(mapLogs()).toEqual([['[map]', 'main', 'could not restore WebGL', error]]);
  });

  it('logs a later error and keeps the working map', () => {
    renderMapCanvas();
    const error = new Error('Could not load tile');
    act(() => renderedMap.props?.onError({ target: createFakeMap().map, error }));
    expect(screen.getByTestId('map')).toBeInTheDocument();
    expect(mapLogs()).toEqual([['[map]', 'details', 'map error', error]]);
  });
});

describe('MapCanvas losing WebGL', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('logs the lost context and keeps the map while the browser restores it', () => {
    renderMapCanvas();
    const fake = loadMap();
    act(() => fake.fire('webglcontextlost'));
    act(() => fake.fire('webglcontextrestored'));
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getByTestId('map')).toBeInTheDocument();
    expect(mapLogs()).toEqual([['[map]', 'details', 'WebGL context lost']]);
  });

  // Otherwise the canvas would stay blank with no explanation.
  it('shows the WebGL message when the browser never restores the context', () => {
    renderMapCanvas({ mapName: 'main' });
    const fake = loadMap();
    act(() => fake.fire('webglcontextlost'));
    act(() => vi.advanceTimersByTime(2_999));
    expect(screen.getByTestId('map')).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByRole('alert')).toHaveTextContent(WEBGL_MESSAGE);
    expect(mapLogs()).toEqual([
      ['[map]', 'main', 'WebGL context lost'],
      ['[map]', 'main', 'WebGL context was not restored'],
    ]);
  });

  it('stops waiting for the context once the map is removed', () => {
    const { unmount } = renderMapCanvas();
    const fake = loadMap();
    act(() => fake.fire('webglcontextlost'));
    unmount();
    act(() => fake.fire('remove'));
    act(() => vi.advanceTimersByTime(10_000));
    expect(mapLogs()).toEqual([['[map]', 'details', 'WebGL context lost']]);
  });
});
