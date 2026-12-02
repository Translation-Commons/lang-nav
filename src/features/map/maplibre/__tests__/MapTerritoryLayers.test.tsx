import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import {
  TERRITORIES_LAYER_ID,
  TERRITORY_HIGHLIGHT_LAYER_ID,
} from '@features/map/maplibre/mapLayerIds';
import MapTerritoryLayers from '@features/map/maplibre/territories/MapTerritoryLayers';

import { getRenderedLayerIds } from './mapLayerStubs';

vi.mock('react-map-gl/maplibre', async () => (await import('./mapLayerStubs')).mapLayerStubs);

const fill = { color: '#0000ff', opacity: 1 };

describe('MapTerritoryLayers', () => {
  it('fills the territories and draws their highlight outline', () => {
    const { container } = render(
      <MapTerritoryLayers
        territoryIds={['FR']}
        fill={fill}
        pinnedTerritoryIds={[]}
        outlineColor="#000"
      />,
    );
    expect(getRenderedLayerIds(container)).toEqual([
      TERRITORIES_LAYER_ID,
      TERRITORY_HIGHLIGHT_LAYER_ID,
    ]);
  });

  it('only fills the territories we know', () => {
    const { container } = render(
      <MapTerritoryLayers
        territoryIds={['FR']}
        fill={fill}
        pinnedTerritoryIds={[]}
        outlineColor="#000"
      />,
    );
    const filter = container
      .querySelector(`[data-layer-id="${TERRITORIES_LAYER_ID}"]`)
      ?.getAttribute('data-filter');
    expect(JSON.parse(filter ?? 'null')).toEqual(['in', ['get', 'iso'], ['literal', ['FR']]]);
  });
});
