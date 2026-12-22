import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, Mock, vi } from 'vitest';

import LoadingStage from '@features/data/context/LoadingStage';
import HoverCardContext from '@features/layers/hovercard/HoverCardContext';
import { COUNTRY_NAMES_SOURCE_ID } from '@features/map/maplibre/mapLayerIds';
import MapLibreEntityMap from '@features/map/maplibre/MapLibreEntityMap';
import { PageParamsContextState } from '@features/params/PageParamsContext';
import usePageParams from '@features/params/usePageParams';
import { DEFAULT_MAP_SETTINGS } from '@features/params/useStoredMapSettings';

import { EntityData } from '@entities/types/EntityTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import { createFakeMap } from './fakeMap';
import { getRenderedBordersLayer, renderedMap, renderedSources } from './mapLayerStubs';
import { makeLanguage, makeTerritory } from './mapTestEntities';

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

async function renderMap(
  entities: EntityData[],
  params: Partial<PageParamsContextState> = {},
  { allowCountryNames = false } = {},
) {
  (usePageParams as Mock).mockReturnValue(createMockUsePageParams(params));
  // A new element each time, since React skips rerendering an element it has already rendered.
  const makeMap = () => (
    <HoverCardContext.Provider value={hoverCard}>
      <MapLibreEntityMap entities={entities} allowCountryNames={allowCountryNames} />
    </HoverCardContext.Provider>
  );
  const view = render(makeMap());
  await screen.findByTestId('map');
  return { ...view, rerenderMap: () => view.rerender(makeMap()) };
}

describe('MapLibreEntityMap borders wiring', () => {
  it('draws the borders from the stored setting', async () => {
    await renderMap([makeLanguage('fra', place)], {
      mapSettings: { ...DEFAULT_MAP_SETTINGS, showBorders: true },
    });
    expect(getRenderedBordersLayer()?.layout).toEqual({ visibility: 'visible' });
  });

  it('leaves the borders off by default', async () => {
    await renderMap([makeLanguage('fra', place)]);
    expect(getRenderedBordersLayer()?.layout).toEqual({ visibility: 'none' });
  });
});

describe('MapLibreEntityMap globe wiring', () => {
  it('draws a globe from the stored setting', async () => {
    await renderMap([makeLanguage('fra', place)], {
      mapSettings: { ...DEFAULT_MAP_SETTINGS, projection: 'globe' },
    });
    expect((renderedMap.props?.mapStyle as { projection?: object }).projection).toEqual({
      type: 'globe',
    });
  });

  // MapLibre leaves the space around the globe clear, and the sea is the page colour.
  it('tints the space around the globe, so its edge shows', async () => {
    const { container } = await renderMap([makeLanguage('fra', place)], {
      mapSettings: { ...DEFAULT_MAP_SETTINGS, projection: 'globe' },
    });
    expect(container.querySelector('.MapZoomContainer')).toHaveClass('bg-accent');
  });

  it('leaves the flat map untinted', async () => {
    const { container } = await renderMap([makeLanguage('fra', place)]);
    expect(container.querySelector('.MapZoomContainer')).not.toHaveClass('bg-accent');
  });

  it('frames the entities only once the map is on the globe', async () => {
    await renderMap([makeLanguage('fra', place)], {
      mapSettings: { ...DEFAULT_MAP_SETTINGS, projection: 'globe' },
    });
    const fake = createFakeMap();
    act(() => renderedMap.props?.onLoad({ target: fake.map }));
    expect(fake.mocks.fitBounds).not.toHaveBeenCalled();

    fake.state.projection = 'globe';
    act(() => fake.fire('styledata'));
    expect(fake.mocks.fitBounds).toHaveBeenCalled();
  });
});

describe('MapLibreEntityMap camera wiring', () => {
  afterEach(() => (dataContext.loadingStage = LoadingStage.AlgorithmsFinished));

  it('starts on the whole world before the camera takes over', async () => {
    await renderMap([makeLanguage('fra', place)]);
    expect(renderedMap.props?.initialViewState).toEqual({
      bounds: [
        [-169, -56],
        [191, 76],
      ],
    });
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

describe('MapLibreEntityMap country names wiring', () => {
  afterEach(() => {
    dataContext.territories = [];
    dataContext.loadingStage = LoadingStage.AlgorithmsFinished;
    delete renderedSources[COUNTRY_NAMES_SOURCE_ID];
  });

  function getNamedCountries() {
    const names = renderedSources[COUNTRY_NAMES_SOURCE_ID] as
      { features: { properties: { id: string } }[] } | undefined;
    return names?.features.map(({ properties }) => properties.id);
  }

  it('names the countries on a map that allows it', async () => {
    dataContext.territories = [makeTerritory('FR', place)];
    await renderMap([makeLanguage('fra', place)], {}, { allowCountryNames: true });
    expect(getNamedCountries()).toEqual(['FR']);
    expect(screen.getByRole('button', { name: 'Country names' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('leaves the names off a map that does not allow them, such as in the details panel', async () => {
    dataContext.territories = [makeTerritory('FR', place)];
    await renderMap([makeLanguage('fra', place)]);
    expect(getNamedCountries()).toBeUndefined();
    expect(screen.queryByRole('button', { name: 'Country names' })).not.toBeInTheDocument();
  });

  it('hides the names once they are switched off', async () => {
    dataContext.territories = [makeTerritory('FR', place)];
    await renderMap(
      [makeLanguage('fra', place)],
      { mapSettings: { ...DEFAULT_MAP_SETTINGS, showCountryNames: false } },
      { allowCountryNames: true },
    );
    expect(getNamedCountries()).toBeUndefined();
  });

  // Supplemental data adds coordinates to the same territory objects, so only the loading stage
  // says they have changed.
  it('names a country once its coordinates arrive', async () => {
    const france = makeTerritory('FR');
    dataContext.territories = [france];
    dataContext.loadingStage = LoadingStage.HasCoreData;
    const { rerenderMap } = await renderMap(
      [makeLanguage('fra', place)],
      {},
      {
        allowCountryNames: true,
      },
    );
    expect(getNamedCountries()).toEqual([]);

    Object.assign(france, place);
    dataContext.loadingStage = LoadingStage.HasSupplementalData;
    rerenderMap();
    expect(getNamedCountries()).toEqual(['FR']);
  });
});
