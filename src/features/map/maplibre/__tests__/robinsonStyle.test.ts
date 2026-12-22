import type { FillLayerSpecification, GeoJSONSourceSpecification } from 'maplibre-gl';
import { describe, expect, it } from 'vitest';

import { getBaseMapStyle } from '@features/map/maplibre/style/getBaseMapStyle';
import { getProjectionType } from '@features/map/maplibre/style/getProjectionType';
import { getWorldOutline } from '@features/map/maplibre/style/getWorldOutline';
import type { MapProjection } from '@features/params/useStoredMapSettings';

import { testThemeColors as colors } from './mapTestEntities';

function getStyle(projection: MapProjection) {
  return getBaseMapStyle(colors, { showBorders: false, projection });
}

function getCountriesUrl(projection: MapProjection) {
  return (getStyle(projection).sources.countries as GeoJSONSourceSpecification).data;
}

describe('getProjectionType', () => {
  it.each([
    ['flat', 'mercator'],
    ['globe', 'globe'],
    ['robinson', 'custom:robinson'],
  ] as const)('names %s as MapLibre’s %s', (projection, type) => {
    expect(getProjectionType(projection)).toBe(type);
  });
});

describe('getBaseMapStyle in Robinson', () => {
  it('draws in the Robinson projection', () => {
    expect(getStyle('robinson').projection).toEqual({ type: 'custom:robinson' });
  });

  it('loads the copy of the country shapes cut at its edge, and only in Robinson', () => {
    expect(getCountriesUrl('robinson')).toMatch(
      /\/data\/naturalearth\/countries-robinson\.geojson$/,
    );
    expect(getCountriesUrl('flat')).toMatch(/\/data\/naturalearth\/countries\.geojson$/);
    expect(getCountriesUrl('globe')).toMatch(/\/data\/naturalearth\/countries\.geojson$/);
  });

  // The page tint around the world shows its outline, as around the globe.
  it('fills only the world with the ocean colour, under the land', () => {
    const { layers, sources } = getStyle('robinson');
    const ocean = layers.find((layer) => layer.id === 'ocean');
    expect(ocean?.layout).toEqual({ visibility: 'none' });

    const worldIndex = layers.findIndex((layer) => layer.id === 'world');
    const world = layers[worldIndex] as FillLayerSpecification;
    expect(world.paint).toEqual({ 'fill-color': colors.ocean });
    expect(worldIndex).toBeLessThan(layers.findIndex((layer) => layer.id === 'land'));
    expect(sources[world.source]).toEqual({ type: 'geojson', data: getWorldOutline() });
  });

  it.each(['flat', 'globe'] as const)(
    'keeps the %s map as it was, with no outline',
    (projection) => {
      const { layers, sources } = getStyle(projection);
      expect(layers.find((layer) => layer.id === 'ocean')?.layout).toBeUndefined();
      expect(layers.some((layer) => layer.id === 'world')).toBe(false);
      expect(Object.keys(sources)).toEqual(['countries']);
    },
  );
});

// Robinson is centred on 11°E, so its edge is the meridian 180° away on both sides.
describe('getWorldOutline', () => {
  const [ring] = getWorldOutline().geometry.coordinates;
  const longitudes = ring.map(([longitude]) => longitude);
  const latitudes = ring.map(([, latitude]) => latitude);

  it('runs from pole to pole along both edges', () => {
    expect(Math.min(...longitudes)).toBe(-169);
    expect(Math.max(...longitudes)).toBe(191);
    expect(Math.min(...latitudes)).toBe(-90);
    expect(Math.max(...latitudes)).toBe(90);
  });

  it('is a closed ring', () => {
    expect(ring[ring.length - 1]).toEqual(ring[0]);
  });

  // MapLibre joins the points with straight lines on screen, and Robinson's edges curve.
  it('has a point every degree along each edge', () => {
    const latitudesAlong = (edge: number) =>
      new Set(ring.filter(([longitude]) => longitude === edge).map(([, latitude]) => latitude));
    expect(latitudesAlong(191).size).toBe(181);
    expect(latitudesAlong(-169).size).toBe(181);
  });
});
