import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, Mock, vi } from 'vitest';

import LoadingStage from '@features/data/context/LoadingStage';
import HoverCardContext from '@features/layers/hovercard/HoverCardContext';
import MapLibreEntityMap from '@features/map/maplibre/MapLibreEntityMap';
import { WORLD_BOUNDS } from '@features/map/maplibre/view/zoomLimits';
import { PageParamsContextState } from '@features/params/PageParamsContext';
import usePageParams from '@features/params/usePageParams';

import { EntityData } from '@entities/types/EntityTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import { createFakeMap } from './fakeMap';
import { getRenderedBordersLayer, renderedMap } from './mapLayerStubs';
import { makeLanguage } from './mapTestEntities';

// These tests check that the assembled map hands the stored view settings and the camera to
// react-map-gl, which the hooks' own tests can't see.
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

const place = { latitude: 46, longitude: 2 };
const hoverCard = {
  showHoverCard: vi.fn(),
  hideHoverCard: vi.fn(),
  onMouseLeaveTriggeringElement: vi.fn(),
};

async function renderMap(entities: EntityData[], params: Partial<PageParamsContextState> = {}) {
  (usePageParams as Mock).mockReturnValue(createMockUsePageParams(params));
  // A new element each time, since React skips rerendering an element it has already rendered.
  const makeMap = () => (
    <HoverCardContext.Provider value={hoverCard}>
      <MapLibreEntityMap entities={entities} />
    </HoverCardContext.Provider>
  );
  const view = render(makeMap());
  await screen.findByTestId('map');
  return { ...view, rerenderMap: () => view.rerender(makeMap()) };
}

describe('MapLibreEntityMap borders wiring', () => {
  it('draws the borders from the stored setting', async () => {
    await renderMap([makeLanguage('fra', place)], { showMapBorders: true });
    expect(getRenderedBordersLayer()?.layout).toEqual({ visibility: 'visible' });
  });

  it('leaves the borders off by default', async () => {
    await renderMap([makeLanguage('fra', place)]);
    expect(getRenderedBordersLayer()?.layout).toEqual({ visibility: 'none' });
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
