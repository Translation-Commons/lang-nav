import { describe, expect, it, vi } from 'vitest';

import MapCanvas from '@features/map/maplibre/MapCanvas';
import MapErrorBoundary from '@features/map/maplibre/MapErrorBoundary';
import {
  DOTS_LAYER_ID,
  TERRITORIES_LAYER_ID,
  TERRITORY_HIGHLIGHT_LAYER_ID,
} from '@features/map/maplibre/mapLayerIds';
import { getBaseMapStyle } from '@features/map/maplibre/style/getBaseMapStyle';

import { createFakeMap } from './fakeMap';
import { getRenderedLayerIds, renderedMap } from './mapLayerStubs';
import { testThemeColors as colors } from './mapTestEntities';
import { languageContent, renderMapCanvas } from './renderMapCanvas';

// jsdom has no WebGL or workers, so stand in for the map and skip the worker setup.
vi.mock('@features/map/maplibre/style/setUpMapLibre', () => ({}));
vi.mock('react-map-gl/maplibre', async () => (await import('./mapLayerStubs')).mapLayerStubs);

describe('MapCanvas drawing', () => {
  it('draws the base map style for the theme colours', () => {
    renderMapCanvas();
    expect(renderedMap.props?.mapStyle).toEqual(getBaseMapStyle(colors));
  });

  it('draws only the dots on a language map', () => {
    const { container } = renderMapCanvas();
    expect(getRenderedLayerIds(container)).not.toContain(TERRITORIES_LAYER_ID);
    expect(getRenderedLayerIds(container)).toContain(DOTS_LAYER_ID);
  });

  it('fills and outlines countries on a territory map', () => {
    const { container } = renderMapCanvas({
      content: { ...languageContent, showTerritories: true },
    });
    expect(getRenderedLayerIds(container)).toEqual(
      expect.arrayContaining([TERRITORIES_LAYER_ID, TERRITORY_HIGHLIGHT_LAYER_ID]),
    );
  });
});

// A theme switch while the map is open recolours it without a reload.
describe('MapCanvas theme switch', () => {
  const darkColors = {
    ocean: '#111111',
    land: '#434343',
    border: '#111111',
    primary: '#3399ff',
    secondary: '#333333',
    text: '#eeeeee',
  };

  it('restyles the base map, the outlines and the dots with the new colours', () => {
    const { container, rerender, props } = renderMapCanvas({
      content: { ...languageContent, showTerritories: true },
    });
    rerender(
      <MapErrorBoundary>
        <MapCanvas {...props} colors={darkColors} />
      </MapErrorBoundary>,
    );
    expect(renderedMap.props?.mapStyle).toEqual(getBaseMapStyle(darkColors));
    const paintOf = (layerId: string) =>
      container.querySelector(`[data-layer-id="${layerId}"]`)?.getAttribute('data-paint');
    expect(paintOf(TERRITORY_HIGHLIGHT_LAYER_ID)).toContain(darkColors.text);
    expect(paintOf(DOTS_LAYER_ID)).toContain(darkColors.primary);
  });
});

describe('MapCanvas loading', () => {
  it('marks the map busy and hands it to the camera once loaded', () => {
    const { props } = renderMapCanvas();
    const fake = createFakeMap();
    renderedMap.props?.onLoad({ target: fake.map });
    expect(fake.container.dataset.mapIdle).toBe('false');
    expect(props.onLoad).toHaveBeenCalledWith(fake.map);
  });
});
