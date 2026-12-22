import type { Map as MapLibreMap } from 'maplibre-gl';
import { vi } from 'vitest';

type FakeMapOptions = {
  width?: number;
  height?: number;
  // The zoom cameraForBounds answers with; undefined is how MapLibre says the bounds can't fit.
  worldZoom?: number | undefined;
  // What the countries source holds once loaded; without it the map has no such source.
  countryShapes?: Promise<unknown>;
  // The projection the style is on; a test switches it the way a style diff would.
  projection?: 'mercator' | 'globe' | 'custom:robinson';
  // Where a lng/lat lands on the canvas; by default the whole world stretched over it.
  project?: (lngLat: [number, number]) => { x: number; y: number };
};

type Handler = (event?: unknown) => void;

// A stand-in for a MapLibre map, which needs WebGL that jsdom doesn't have. The camera methods
// keep just enough state (zoom, zoom limits, container size) for the hooks to read back, and
// refuse crossed zoom limits the way MapLibre does.
export function createFakeMap(options: FakeMapOptions = {}) {
  const { width = 1000, height = 500 } = options;
  const worldZoom = 'worldZoom' in options ? options.worldZoom : 1;
  const container = document.createElement('div');
  const canvas = document.createElement('canvas');
  const handlers = new Map<string, Set<Handler>>();
  // MapLibre's own defaults for the zoom limits.
  const state = {
    zoom: 0,
    minZoom: -2,
    maxZoom: 22,
    isMoving: false,
    projection: options.projection ?? 'mercator',
    maxBounds: null as unknown,
    // What getBounds reports: [[west, south], [east, north]].
    view: [
      [-180, -85],
      [180, 85],
    ],
  };
  setContainerSize(container, width, height);

  const mocks = {
    getContainer: () => container,
    getProjection: () => ({ type: state.projection }),
    getCanvas: () => canvas,
    project: vi.fn(
      options.project ??
        (([longitude, latitude]: [number, number]) => ({
          x: ((longitude + 180) / 360) * width,
          y: ((90 - latitude) / 180) * height,
        })),
    ),
    getMaxBounds: () => state.maxBounds,
    setMaxBounds: vi.fn((bounds: unknown) => (state.maxBounds = bounds)),
    cameraForBounds: vi.fn(() =>
      worldZoom === undefined ? undefined : { center: [11, 10], zoom: worldZoom },
    ),
    easeTo: vi.fn((camera: { zoom?: number }) => {
      if (camera.zoom != null) state.zoom = camera.zoom;
    }),
    fitBounds: vi.fn(),
    zoomTo: vi.fn(),
    getZoom: () => state.zoom,
    setZoom: vi.fn((zoom: number) => (state.zoom = zoom)),
    getMinZoom: () => state.minZoom,
    setMinZoom: vi.fn((zoom: number) => {
      if (zoom > state.maxZoom)
        throw new Error('minZoom must be between -2 and the current maxZoom');
      state.minZoom = zoom;
    }),
    getMaxZoom: () => state.maxZoom,
    setMaxZoom: vi.fn((zoom: number) => {
      if (zoom < state.minZoom) throw new Error('maxZoom must be greater than the current minZoom');
      state.maxZoom = zoom;
    }),
    isMoving: () => state.isMoving,
    setFeatureState: vi.fn(),
    setPaintProperty: vi.fn(),
    getBounds: () => {
      const [[west, south], [east, north]] = state.view;
      return {
        getWest: () => west,
        getSouth: () => south,
        getEast: () => east,
        getNorth: () => north,
      };
    },
    getLayer: vi.fn((layerId: string) => ({ id: layerId })),
    queryRenderedFeatures: vi.fn((): unknown[] => []),
    getSource: vi.fn((sourceId: string) =>
      sourceId === 'countries' && options.countryShapes
        ? { getData: () => options.countryShapes }
        : undefined,
    ),
    touchZoomRotate: { disableRotation: vi.fn() },
    keyboard: { disableRotation: vi.fn() },
    on: vi.fn((type: string, handler: Handler) => {
      if (!handlers.has(type)) handlers.set(type, new Set());
      handlers.get(type)?.add(handler);
    }),
    off: vi.fn((type: string, handler: Handler) => handlers.get(type)?.delete(handler)),
    once: vi.fn((type: string, handler: Handler) => {
      const onceHandler = (event?: unknown) => {
        handlers.get(type)?.delete(onceHandler);
        handler(event);
      };
      mocks.on(type, onceHandler);
    }),
  };

  return {
    map: mocks as unknown as MapLibreMap,
    mocks,
    container,
    canvas,
    state,
    fire: (type: string, event?: unknown) =>
      handlers.get(type)?.forEach((handler) => handler(event)),
    listenerCount: (type: string) => handlers.get(type)?.size ?? 0,
    setSize: (newWidth: number, newHeight = height) =>
      setContainerSize(container, newWidth, newHeight),
  };
}

function setContainerSize(container: HTMLElement, width: number, height: number) {
  Object.defineProperty(container, 'clientWidth', { value: width, configurable: true });
  Object.defineProperty(container, 'clientHeight', { value: height, configurable: true });
}
