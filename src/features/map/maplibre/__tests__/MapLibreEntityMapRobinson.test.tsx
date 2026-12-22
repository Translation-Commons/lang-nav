import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, Mock, vi } from 'vitest';

import LoadingStage from '@features/data/context/LoadingStage';
import HoverCardContext from '@features/layers/hovercard/HoverCardContext';
import MapLibreEntityMap from '@features/map/maplibre/MapLibreEntityMap';
import usePageParams from '@features/params/usePageParams';
import { DEFAULT_MAP_SETTINGS } from '@features/params/useStoredMapSettings';

import { EntityData } from '@entities/types/EntityTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import { createFakeMap } from './fakeMap';
import { renderedMap } from './mapLayerStubs';
import { makeLanguage } from './mapTestEntities';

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
const loadRobinsonProjection = vi.fn<() => Promise<boolean>>();
vi.mock('@features/map/maplibre/projection/loadRobinsonProjection', () => ({
  loadRobinsonProjection: () => loadRobinsonProjection(),
}));

const hoverCard = {
  showHoverCard: vi.fn(),
  hideHoverCard: vi.fn(),
  onMouseLeaveTriggeringElement: vi.fn(),
};

async function renderRobinsonMap() {
  (usePageParams as Mock).mockReturnValue(
    createMockUsePageParams({ mapSettings: { ...DEFAULT_MAP_SETTINGS, projection: 'robinson' } }),
  );
  const view = render(
    <HoverCardContext.Provider value={hoverCard}>
      <MapLibreEntityMap entities={[makeLanguage('fra', { latitude: 46, longitude: 2 })]} />
    </HoverCardContext.Provider>,
  );
  await screen.findByTestId('map');
  return view;
}

function getRenderedProjection() {
  return (renderedMap.props?.mapStyle as { projection?: object }).projection;
}

describe('MapLibreEntityMap in Robinson', () => {
  beforeEach(() => {
    loadRobinsonProjection.mockReset().mockResolvedValue(true);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it('draws the stored Robinson choice, with the page tint around the world', async () => {
    const { container } = await renderRobinsonMap();
    expect(getRenderedProjection()).toEqual({ type: 'custom:robinson' });
    expect(container.querySelector('.MapZoomContainer')).toHaveClass('bg-accent');
  });

  it('draws the flat map, untinted, when Robinson cannot be registered', async () => {
    loadRobinsonProjection.mockResolvedValue(false);
    const { container } = await renderRobinsonMap();
    expect(getRenderedProjection()).toEqual({ type: 'mercator' });
    expect(container.querySelector('.MapZoomContainer')).not.toHaveClass('bg-accent');
  });

  it('turns flat when Robinson fails while drawing', async () => {
    await renderRobinsonMap();
    const fake = createFakeMap({ projection: 'custom:robinson' });
    act(() =>
      renderedMap.props?.onError({
        target: fake.map,
        error: new Error('worker'),
        sourceId: 'dots',
      }),
    );
    expect(getRenderedProjection()).toEqual({ type: 'mercator' });
  });
});
