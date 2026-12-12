import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, Mock, vi } from 'vitest';

import LoadingStage from '@features/data/context/LoadingStage';
import HoverCardContext from '@features/layers/hovercard/HoverCardContext';
import MapLibreEntityMap from '@features/map/maplibre/MapLibreEntityMap';
import { PageParamsContextState } from '@features/params/PageParamsContext';
import usePageParams from '@features/params/usePageParams';

import { EntityData, EntityType } from '@entities/types/EntityTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import { createFakeMap } from './fakeMap';
import { renderedMap } from './mapLayerStubs';
import { makeLanguage, makeLocale, makeTerritory } from './mapTestEntities';

// These tests check that the assembled map feeds the dropped-entity log what it draws, which
// the log hook's own tests can't see.
vi.mock('@features/map/maplibre/style/setUpMapLibre', () => ({}));
vi.mock('react-map-gl/maplibre', async () => (await import('./mapLayerStubs')).mapLayerStubs);
vi.mock('@features/map/maplibre/style/resolveCssColor', () => ({
  resolveCssColor: (color: string) => color,
}));
vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));
vi.mock('@features/data/context/useDataContext', () => ({
  useDataContext: () => ({ territories: [], loadingStage: LoadingStage.AlgorithmsFinished }),
}));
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
  mapName?: 'main',
) {
  (usePageParams as Mock).mockReturnValue(createMockUsePageParams(params));
  render(
    <HoverCardContext.Provider value={hoverCard}>
      <MapLibreEntityMap entities={entities} mapName={mapName} />
    </HoverCardContext.Provider>,
  );
  await screen.findByTestId('map');
}

function loadCountryShapes(isoCodes: string[]) {
  const countryShapes = Promise.resolve({
    type: 'FeatureCollection',
    features: isoCodes.map((iso) => ({ properties: { iso } })),
  });
  act(() => renderedMap.props?.onLoad({ target: createFakeMap({ countryShapes }).map }));
  return countryShapes;
}

describe('MapLibreEntityMap dropped-entity log', () => {
  let debug: Mock;

  beforeEach(() => {
    debug = vi.spyOn(console, 'debug').mockImplementation(() => {}) as unknown as Mock;
  });

  afterEach(() => vi.restoreAllMocks());

  it('logs nothing when every entity is on the map', async () => {
    await renderMap([makeTerritory('FR', place)], { entType: EntityType.Territory });
    const countryShapes = loadCountryShapes(['FR']);
    await act(() => countryShapes);
    expect(debug).not.toHaveBeenCalled();
  });

  // The list under the map already names entities with no coordinates.
  it("doesn't log entities with no coordinates", async () => {
    await renderMap([makeLanguage('fra', place), makeLanguage('xyz')]);
    expect(debug).not.toHaveBeenCalled();
  });

  // The map's drawable entities already leave these locales out, so the log has to be given
  // the entities from the results.
  it('says which locales have no territory', async () => {
    await renderMap([makeLocale('fra_XX')], { entType: EntityType.Locale });
    expect(debug).toHaveBeenCalledExactlyOnceWith(
      '[map]',
      'details',
      'locale with no territory (1):',
      'fra_XX',
    );
  });

  it('says which territories have no country shape once the map has loaded them', async () => {
    await renderMap(
      [makeTerritory('FR', place), makeTerritory('GI', place)],
      { entType: EntityType.Territory },
      'main',
    );
    loadCountryShapes(['FR']);
    await waitFor(() =>
      expect(debug).toHaveBeenCalledWith(
        '[map]',
        'main',
        'territory with no country shape (1):',
        'GI',
      ),
    );
  });
});
