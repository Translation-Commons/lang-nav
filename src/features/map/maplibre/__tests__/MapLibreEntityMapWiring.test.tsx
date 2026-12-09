import { act, render, screen } from '@testing-library/react';
import type { FeatureCollection, Point } from 'geojson';
import type { MapGeoJSONFeature, MapLayerMouseEvent, MapMouseEvent } from 'maplibre-gl';
import { afterEach, beforeEach, describe, expect, it, Mock, vi } from 'vitest';

import LoadingStage from '@features/data/context/LoadingStage';
import HoverCardContext from '@features/layers/hovercard/HoverCardContext';
import type { DotProperties } from '@features/map/maplibre/dots/buildDotFeatures';
import {
  DOTS_LAYER_ID,
  DOTS_SOURCE_ID,
  TERRITORIES_LAYER_ID,
} from '@features/map/maplibre/mapLayerIds';
import MapLibreEntityMap from '@features/map/maplibre/MapLibreEntityMap';
import { WORLD_BOUNDS } from '@features/map/maplibre/view/zoomLimits';
import { PageParamsContextState } from '@features/params/PageParamsContext';
import usePageParams from '@features/params/usePageParams';

import { EntityData, EntityType } from '@entities/types/EntityTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import { createFakeMap } from './fakeMap';
import { renderedMap, renderedSources } from './mapLayerStubs';
import { makeLanguage, makeTerritory } from './mapTestEntities';

// These tests check that the assembled map hands each hook's output to react-map-gl, which the
// hooks' own tests can't see.
vi.mock('@features/map/maplibre/style/setUpMapLibre', () => ({}));
vi.mock('react-map-gl/maplibre', async () => (await import('./mapLayerStubs')).mapLayerStubs);
vi.mock('@features/map/maplibre/style/resolveCssColor', () => ({
  resolveCssColor: (color: string) => color,
}));
vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));
const dataContext = {
  territories: [] as EntityData[],
  loadingStage: LoadingStage.AlgorithmsFinished,
};
vi.mock('@features/data/context/useDataContext', () => ({ useDataContext: () => dataContext }));
vi.mock('@features/transforms/coloring/ColorBar', () => ({ default: () => null }));
vi.mock('@widgets/cardlists/PinnedMiniCardList', () => ({ default: () => null }));
vi.mock('@features/map/MapHoverCard', () => ({
  default: ({ ent }: { ent: EntityData }) => <span>{ent.nameDisplay}</span>,
}));

// Entities get a place unless a test is about missing ones, since the map logs those.
const place = { latitude: 46, longitude: 2 };

const hoverCard = {
  showHoverCard: vi.fn(),
  hideHoverCard: vi.fn(),
  onMouseLeaveTriggeringElement: vi.fn(),
};

async function renderMap(
  entities: EntityData[],
  params: Partial<PageParamsContextState> = {},
  props: Partial<React.ComponentProps<typeof MapLibreEntityMap>> = {},
) {
  (usePageParams as Mock).mockReturnValue(createMockUsePageParams(params));
  // A new element each time, since React skips rerendering an element it has already rendered.
  const makeMap = () => (
    <HoverCardContext.Provider value={hoverCard}>
      <MapLibreEntityMap entities={entities} {...props} />
    </HoverCardContext.Provider>
  );
  const view = render(makeMap());
  await screen.findByTestId('map');
  return { ...view, rerenderMap: () => view.rerender(makeMap()) };
}

function getDots() {
  return renderedSources[DOTS_SOURCE_ID] as FeatureCollection<Point, DotProperties>;
}

function stubContainerWidth(width: number) {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private callback: ResizeObserverCallback) {}
      observe() {
        this.callback([{ contentRect: { width } }] as never, this as never);
      }
      disconnect() {}
    },
  );
}

describe('MapLibreEntityMap hover', () => {
  beforeEach(() => vi.clearAllMocks());

  it('highlights a hovered dot, shows its card and the pointer cursor', async () => {
    await renderMap([makeLanguage('fra', { latitude: 46, longitude: 2 })]);
    const fake = createFakeMap();
    act(() =>
      renderedMap.props?.onMouseMove({
        target: fake.map,
        features: [{ id: 'fra', source: DOTS_SOURCE_ID } as MapGeoJSONFeature],
        originalEvent: { clientX: 5, clientY: 6 },
      } as unknown as MapLayerMouseEvent),
    );
    expect(fake.mocks.setFeatureState).toHaveBeenCalledWith(
      { source: DOTS_SOURCE_ID, id: 'fra' },
      { hover: true },
    );
    expect(hoverCard.showHoverCard).toHaveBeenCalledWith(expect.anything(), 5, 6);
    expect(renderedMap.props?.cursor).toBe('pointer');

    act(() => renderedMap.props?.onMouseOut({ target: fake.map } as unknown as MapMouseEvent));
    expect(renderedMap.props?.cursor).toBe('grab');
  });

  it('only listens to the dots on a language map', async () => {
    await renderMap([makeLanguage('fra', place)]);
    expect(renderedMap.props?.interactiveLayerIds).toEqual([DOTS_LAYER_ID]);
  });

  it('listens to the dots and the countries on a territory map', async () => {
    await renderMap([makeTerritory('FR', place)], { entType: EntityType.Territory });
    expect(renderedMap.props?.interactiveLayerIds).toEqual([DOTS_LAYER_ID, TERRITORIES_LAYER_ID]);
  });
});

describe('MapLibreEntityMap dots', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('draws the most important entity on top, in the sort order', async () => {
    const small = makeLanguage('small', { latitude: 1, longitude: 1 });
    const big = makeLanguage('big', { latitude: 2, longitude: 2 });
    big.pop = { overall: 1000 } as typeof big.pop;
    await renderMap([small, big]);
    expect(getDots().features.map((dot) => dot.properties.id)).toEqual(['big', 'small']);
  });

  it('sizes the dots from the width of the map', async () => {
    const french = makeLanguage('fra', { latitude: 46, longitude: 2 });
    stubContainerWidth(600);
    const { unmount } = await renderMap([french]);
    const narrowRadius = getDots().features[0].properties.radius;
    unmount();

    stubContainerWidth(1200);
    await renderMap([french]);
    expect(getDots().features[0].properties.radius).toBe(narrowRadius * 2);
  });

  it('draws bigger dots on a map meant to be smaller', async () => {
    const french = makeLanguage('fra', { latitude: 46, longitude: 2 });
    const { unmount } = await renderMap([french], {}, { maxWidth: 2000 });
    const fullSizeRadius = getDots().features[0].properties.radius;
    unmount();

    await renderMap([french], {}, { maxWidth: 1000 });
    expect(getDots().features[0].properties.radius).toBeGreaterThan(fullSizeRadius);
  });

  it('outlines pinned dots on a map with a card list', async () => {
    const { container } = await renderMap(
      [makeLanguage('fra', { latitude: 46, longitude: 2 })],
      { pinned: ['fra'] },
      { allowSidebar: true },
    );
    const dotLayer = container.querySelector(`[data-layer-id="${DOTS_LAYER_ID}"]`);
    expect(dotLayer?.getAttribute('data-paint')).toContain('"fra"');
  });
});

describe('MapLibreEntityMap logging', () => {
  afterEach(() => vi.restoreAllMocks());

  it.each([
    [{}, 'details'],
    [{ mapName: 'main' as const }, 'main'],
  ])('names the map in its logs, given %o', async (props, name) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await renderMap([makeLanguage('fra', place)], {}, props);
    const error = new Error('Could not load tile');
    act(() => renderedMap.props?.onError({ target: createFakeMap().map, error }));
    expect(console.error).toHaveBeenCalledWith('[map]', name, 'map error', error);
  });
});

describe('MapLibreEntityMap camera wiring', () => {
  afterEach(() => (dataContext.loadingStage = LoadingStage.AlgorithmsFinished));

  it('starts on the whole world before the camera takes over', async () => {
    await renderMap([makeLanguage('fra', place)]);
    expect(renderedMap.props?.initialViewState).toEqual({ bounds: WORLD_BOUNDS });
  });

  // Supplemental data adds coordinates to the same entity objects, so only the
  // loading stage says they have changed.
  it('fits the entities once their coordinates arrive', async () => {
    const french = makeLanguage('fra');
    dataContext.loadingStage = LoadingStage.HasCoreData;
    const { rerenderMap } = await renderMap([french]);
    const fake = createFakeMap();
    act(() => renderedMap.props?.onLoad({ target: fake.map }));
    expect(fake.mocks.fitBounds).not.toHaveBeenCalled();

    Object.assign(french, { latitude: 46, longitude: 2 });
    dataContext.loadingStage = LoadingStage.HasSupplementalData;
    rerenderMap();
    expect(fake.mocks.fitBounds).toHaveBeenCalled();
  });
});
