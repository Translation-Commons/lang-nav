import { act, render, screen } from '@testing-library/react';
import type { FeatureCollection, Point } from 'geojson';
import { describe, expect, it, Mock, vi } from 'vitest';

import LoadingStage from '@features/data/context/LoadingStage';
import HoverCardContext from '@features/layers/hovercard/HoverCardContext';
import type { DotProperties } from '@features/map/maplibre/dots/buildDotFeatures';
import { DOTS_LAYER_ID, DOTS_SOURCE_ID } from '@features/map/maplibre/mapLayerIds';
import MapLibreEntityMap from '@features/map/maplibre/MapLibreEntityMap';
import { PageParamsContextState } from '@features/params/PageParamsContext';
import usePageParams from '@features/params/usePageParams';

import { EntityData, EntityType } from '@entities/types/EntityTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import { evaluateExpression } from './evaluateExpression';
import { createFakeMap } from './fakeMap';
import { getLayerAttribute, renderedMap, renderedSources } from './mapLayerStubs';
import { makeLanguage, makeTerritory } from './mapTestEntities';

// These tests check that the assembled map applies the result limit to what is in view, which
// the reveal hook's own tests can't see.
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

const hoverCard = {
  showHoverCard: vi.fn(),
  hideHoverCard: vi.fn(),
  onMouseLeaveTriggeringElement: vi.fn(),
};

async function renderLoadedMap(entities: EntityData[], params: Partial<PageParamsContextState>) {
  (usePageParams as Mock).mockReturnValue(createMockUsePageParams(params));
  const { container } = render(
    <HoverCardContext.Provider value={hoverCard}>
      <MapLibreEntityMap entities={entities} />
    </HoverCardContext.Provider>,
  );
  await screen.findByTestId('map');
  act(() => renderedMap.props?.onLoad({ target: createFakeMap().map }));
  return container;
}

// Most important first, the reverse of the order the dots are drawn in.
function getShownDotIds(container: HTMLElement): string[] {
  const paint = getLayerAttribute(container, DOTS_LAYER_ID, 'data-paint');
  const dots = renderedSources[DOTS_SOURCE_ID] as FeatureCollection<Point, DotProperties>;
  return dots.features
    .filter((dot) => Number(evaluateExpression(paint['circle-radius'], dot)) > 0)
    .map((dot) => dot.properties.id)
    .reverse();
}

describe('MapLibreEntityMap limit to view', () => {
  it('shows only as many languages as the limit, the most important in view', async () => {
    const container = await renderLoadedMap(
      [
        makeLanguage('hau', { latitude: 9, longitude: 8 }),
        makeLanguage('swh', { latitude: 0.5, longitude: 38 }),
      ],
      { entType: EntityType.Language, limit: 1 },
    );
    expect(getShownDotIds(container)).toEqual(['hau']);
  });

  // Territories and locales are drawn as country shapes too, so a dot limit would hide nothing
  // useful there.
  it('leaves territory dots alone', async () => {
    const container = await renderLoadedMap(
      [
        makeTerritory('NG', { latitude: 9, longitude: 8 }),
        makeTerritory('KE', { latitude: 0.5, longitude: 38 }),
      ],
      { entType: EntityType.Territory, limit: 1 },
    );
    expect(getShownDotIds(container)).toEqual(['NG', 'KE']);
  });
});
