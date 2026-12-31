import { act, render, screen } from '@testing-library/react';
import type { MapGeoJSONFeature, MapMouseEvent } from 'maplibre-gl';
import { afterEach, beforeEach, describe, expect, it, Mock, vi } from 'vitest';

import LoadingStage from '@features/data/context/LoadingStage';
import HoverCardContext from '@features/layers/hovercard/HoverCardContext';
import {
  COUNTRIES_SOURCE_ID,
  DOTS_LAYER_ID,
  DOTS_SOURCE_ID,
  TERRITORIES_LAYER_ID,
  TERRITORY_HIGHLIGHT_LAYER_ID,
} from '@features/map/maplibre/mapLayerIds';
import MapLibreEntityMap from '@features/map/maplibre/MapLibreEntityMap';
import { PageParamsContextState } from '@features/params/PageParamsContext';
import usePageParams from '@features/params/usePageParams';
import { DEFAULT_MAP_SETTINGS } from '@features/params/useStoredMapSettings';
import Field from '@features/transforms/fields/Field';

import { EntityData, EntityType } from '@entities/types/EntityTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import { createFakeMap } from './fakeMap';
import { renderedMap } from './mapLayerStubs';
import { makeLanguage, makeLocale, makeTerritory } from './mapTestEntities';
import { stubResizableContainer } from './stubResizableContainer';

vi.mock('@features/map/maplibre/style/setUpMapLibre', () => ({}));
vi.mock('react-map-gl/maplibre', async () => (await import('./mapLayerStubs')).mapLayerStubs);
// jsdom has no canvas to resolve colours with, so pass them through.
vi.mock('@features/map/maplibre/style/resolveCssColor', () => ({
  resolveCssColor: (color: string) => color,
}));
vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));
const france = makeTerritory('FR', { latitude: 46, longitude: 2 });
const dataContext = { territories: [france], loadingStage: LoadingStage.AlgorithmsFinished };
vi.mock('@features/data/context/useDataContext', () => ({ useDataContext: () => dataContext }));
vi.mock('@features/transforms/coloring/ColorBar', () => ({ default: () => <div>colour bar</div> }));
vi.mock('@widgets/cardlists/PinnedMiniCardList', () => ({
  default: () => <div>pinned cards</div>,
}));

const french = makeLanguage('fra', { latitude: 46, longitude: 2 });
const frenchInFrance = makeLocale('fra_FR', france);
const updatePageParams = vi.fn();
const hoverCard = {
  showHoverCard: vi.fn(),
  hideHoverCard: vi.fn(),
  onMouseLeaveTriggeringElement: vi.fn(),
};

type MapProps = Partial<React.ComponentProps<typeof MapLibreEntityMap>>;

async function renderMap(
  params: Partial<PageParamsContextState> = {},
  props: MapProps = {},
  entities: EntityData[] = [french],
) {
  (usePageParams as Mock).mockReturnValue(
    createMockUsePageParams({ updatePageParams, colorBy: Field.Population, ...params }),
  );
  const view = render(
    <HoverCardContext.Provider value={hoverCard}>
      <MapLibreEntityMap entities={entities} {...props} />
    </HoverCardContext.Provider>,
  );
  await screen.findByTestId('map');
  return view;
}

function clickOn(id: string, source = DOTS_SOURCE_ID) {
  const fake = createFakeMap();
  fake.mocks.queryRenderedFeatures.mockReturnValue([{ id, source } as MapGeoJSONFeature]);
  renderedMap.props?.onClick({ target: fake.map, point: { x: 0, y: 0 } } as MapMouseEvent);
  return fake;
}

describe('MapLibreEntityMap clicking', () => {
  beforeEach(() => vi.clearAllMocks());

  it('opens the details of the clicked entity', async () => {
    await renderMap();
    clickOn('fra');
    expect(updatePageParams).toHaveBeenCalledWith({ entID: 'fra' });
  });

  it('pins the clicked entity when the map has a card list', async () => {
    await renderMap({ pinned: [] }, { allowSidebar: true });
    clickOn('fra');
    expect(updatePageParams).toHaveBeenCalledWith({ pinned: ['fra'] });
  });

  it('unpins an entity that is already pinned', async () => {
    await renderMap({ pinned: ['deu', 'fra'] }, { allowSidebar: true });
    clickOn('fra');
    expect(updatePageParams).toHaveBeenCalledWith({ pinned: ['deu'] });
  });

  it('lets countries be clicked on a territory map', async () => {
    await renderMap({ entType: EntityType.Territory }, {}, [france]);
    const fake = clickOn('FR', COUNTRIES_SOURCE_ID);
    expect(fake.mocks.queryRenderedFeatures).toHaveBeenCalledWith(expect.anything(), {
      layers: [DOTS_LAYER_ID, TERRITORIES_LAYER_ID],
    });
    expect(updatePageParams).toHaveBeenCalledWith({ entID: 'FR' });
  });
});

describe('MapLibreEntityMap pins', () => {
  // Outlines only show with borders on. Locale pins are locale IDs, but the country shapes are
  // keyed by country code.
  it('outlines the country of a pinned locale', async () => {
    const { container } = await renderMap(
      {
        entType: EntityType.Locale,
        pinned: ['fra_FR'],
        mapSettings: { ...DEFAULT_MAP_SETTINGS, showBorders: true },
      },
      { allowSidebar: true },
      [frenchInFrance],
    );
    const outline = container.querySelector(`[data-layer-id="${TERRITORY_HIGHLIGHT_LAYER_ID}"]`);
    expect(outline?.getAttribute('data-paint')).toContain('["FR"]');
    expect(outline?.getAttribute('data-paint')).not.toContain('fra_FR');
  });

  it('shows the pinned cards only when the map has a card list', async () => {
    await renderMap({}, { allowSidebar: true });
    expect(screen.getByText('pinned cards')).toBeInTheDocument();
  });

  it('ignores pins on a map without a card list', async () => {
    const { container } = await renderMap(
      {
        entType: EntityType.Territory,
        pinned: ['FR'],
        mapSettings: { ...DEFAULT_MAP_SETTINGS, showBorders: true },
      },
      {},
      [france],
    );
    const outline = container.querySelector(`[data-layer-id="${TERRITORY_HIGHLIGHT_LAYER_ID}"]`);
    expect(outline?.getAttribute('data-paint')).not.toContain('"FR"');
    expect(screen.queryByText('pinned cards')).not.toBeInTheDocument();
  });
});

describe('MapLibreEntityMap colour bar', () => {
  it('shows the colour bar when colouring by a field', async () => {
    await renderMap();
    expect(screen.getByText('colour bar')).toBeInTheDocument();
  });

  it('hides the colour bar when the caller turns it off', async () => {
    await renderMap({}, { allowColorBar: false });
    expect(screen.queryByText('colour bar')).not.toBeInTheDocument();
  });

  it('hides the colour bar when not colouring', async () => {
    await renderMap({ colorBy: Field.None });
    expect(screen.queryByText('colour bar')).not.toBeInTheDocument();
  });
});

describe('MapLibreEntityMap camera', () => {
  it('fits the entities once the map loads', async () => {
    await renderMap();
    const fake = createFakeMap();
    act(() => renderedMap.props?.onLoad({ target: fake.map }));
    expect(fake.mocks.fitBounds).toHaveBeenCalled();
    expect(fake.container.dataset.mapIdle).toBe('false');
  });

  it('wires the controls to the map', async () => {
    await renderMap();
    const fake = createFakeMap();
    act(() => renderedMap.props?.onLoad({ target: fake.map }));
    screen.getByRole('button', { name: 'Zoom in' }).click();
    expect(fake.mocks.zoomTo).toHaveBeenCalled();
  });
});

describe('MapLibreEntityMap layout', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('keeps the EntityMap class the screenshot tests select', async () => {
    const { container } = await renderMap();
    expect(container.firstElementChild).toHaveClass('EntityMap');
  });

  // Inside a closed drawer the map's container has no width.
  it('waits for its container to get a width, then fits the entities', async () => {
    stubResizableContainer(0);
    await renderMap();
    const fake = createFakeMap({ width: 0, height: 0, worldZoom: undefined });
    act(() => renderedMap.props?.onLoad({ target: fake.map }));
    expect(screen.getByTestId('map')).toBeInTheDocument();
    expect(fake.mocks.easeTo).not.toHaveBeenCalled();
    expect(fake.mocks.fitBounds).not.toHaveBeenCalled();

    fake.setSize(800, 400);
    fake.mocks.cameraForBounds.mockReturnValue({ center: [11, 10], zoom: 1 });
    act(() => fake.fire('resize'));
    expect(fake.mocks.fitBounds).toHaveBeenCalled();
  });

  it.each([
    [348, true],
    [499, true],
    [500, false],
    [900, false],
  ])('at %ipx wide, uses the small controls: %s', async (width, isSmall) => {
    stubResizableContainer(width);
    await renderMap();
    const column = screen.getByRole('group', { name: 'Move the map' }).parentElement;
    expect(column?.classList.contains('[&_button]:size-6!')).toBe(isSmall);
  });
});

describe('MapLibreEntityMap without WebGL', () => {
  beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}));
  afterEach(() => vi.restoreAllMocks());

  it('shows the WebGL message in place of the map, and keeps the page', async () => {
    await renderMap();
    act(() => renderedMap.props?.onError({ target: null, error: new Error('WebGL2 is required') }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      "This map needs WebGL, which isn't working in this browser right now. Try reloading the page or turning on hardware acceleration.",
    );
    expect(screen.getByText('colour bar')).toBeInTheDocument();
  });

  it('hides the zoom buttons, which have no map to move', async () => {
    await renderMap();
    act(() => renderedMap.props?.onError({ target: null, error: new Error('WebGL2 is required') }));
    expect(screen.queryByRole('button', { name: 'Zoom in' })).not.toBeInTheDocument();
  });
});
