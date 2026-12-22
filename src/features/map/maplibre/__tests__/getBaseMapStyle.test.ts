import type { GeoJSONSourceSpecification } from 'maplibre-gl';
import { describe, expect, it } from 'vitest';

import {
  BORDERS_LAYER_ID,
  COUNTRIES_SOURCE_ID,
  LAND_LAYER_ID,
  OVERLAYS_START_LAYER_ID,
} from '@features/map/maplibre/mapLayerIds';
import { getBaseMapStyle } from '@features/map/maplibre/style/getBaseMapStyle';

import { testThemeColors as colors } from './mapTestEntities';

describe('getBaseMapStyle', () => {
  const style = getBaseMapStyle(colors, { showBorders: false, projection: 'flat' });

  it('is a version 8 style', () => {
    expect(style.version).toBe(8);
  });

  it('draws the countries from the hosted GeoJSON, keyed by ISO code', () => {
    const source = style.sources[COUNTRIES_SOURCE_ID] as GeoJSONSourceSpecification;
    expect(source.data).toMatch(/data\/naturalearth\/countries\.geojson$/);
    expect(source.promoteId).toBe('iso');
  });

  it('stacks ocean, land, borders and the overlays marker in that order', () => {
    expect(style.layers.map((layer) => layer.id)).toEqual([
      'ocean',
      LAND_LAYER_ID,
      BORDERS_LAYER_ID,
      OVERLAYS_START_LAYER_ID,
    ]);
  });

  it('paints each layer with the theme colours', () => {
    const [ocean, land, borders] = style.layers;
    expect(ocean.paint).toMatchObject({ 'background-color': colors.ocean });
    expect(land.paint).toMatchObject({ 'fill-color': colors.land });
    expect(borders.paint).toMatchObject({ 'line-color': colors.border });
  });

  // Languages cross borders, so the map doesn't box them in by country unless asked to.
  it('hides the country borders when they are off', () => {
    const borders = getBaseMapStyle(colors, { showBorders: false, projection: 'flat' }).layers.find(
      ({ id }) => id === BORDERS_LAYER_ID,
    );
    expect(borders?.layout).toEqual({ visibility: 'none' });
  });

  it('shows the country borders when they are on', () => {
    const borders = getBaseMapStyle(colors, { showBorders: true, projection: 'flat' }).layers.find(
      ({ id }) => id === BORDERS_LAYER_ID,
    );
    expect(borders?.layout).toEqual({ visibility: 'visible' });
  });

  it('draws a flat map by default', () => {
    expect(getBaseMapStyle(colors, { showBorders: false, projection: 'flat' }).projection).toEqual({
      type: 'mercator',
    });
  });

  it('draws a globe when asked to', () => {
    expect(getBaseMapStyle(colors, { showBorders: false, projection: 'globe' }).projection).toEqual(
      {
        type: 'globe',
      },
    );
  });
});
