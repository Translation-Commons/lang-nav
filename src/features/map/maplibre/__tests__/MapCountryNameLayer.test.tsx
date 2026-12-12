import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import getCountryNameFeatures from '@features/map/maplibre/labels/getCountryNameFeatures';
import MapCountryNameLayer from '@features/map/maplibre/labels/MapCountryNameLayer';
import {
  COUNTRY_NAMES_LAYER_ID,
  COUNTRY_NAMES_SOURCE_ID,
  OVERLAYS_START_LAYER_ID,
} from '@features/map/maplibre/mapLayerIds';

import { evaluateExpression } from './evaluateExpression';
import { getLayerAttribute, renderedSources } from './mapLayerStubs';
import { makeTerritory, testThemeColors as colors } from './mapTestEntities';

vi.mock('react-map-gl/maplibre', async () => (await import('./mapLayerStubs')).mapLayerStubs);

const features = getCountryNameFeatures([makeTerritory('FR', { latitude: 46, longitude: 2 })]);

function renderLayer() {
  const { container } = render(<MapCountryNameLayer features={features} colors={colors} />);
  return (attribute: string) => getLayerAttribute(container, COUNTRY_NAMES_LAYER_ID, attribute);
}

describe('MapCountryNameLayer', () => {
  it('draws each name from its own source', () => {
    const getAttribute = renderLayer();
    expect(getAttribute('data-source')).toBe(COUNTRY_NAMES_SOURCE_ID);
    expect(renderedSources[COUNTRY_NAMES_SOURCE_ID]).toBe(features);
    expect(getAttribute('data-type')).toBe('symbol');
    expect(getAttribute('data-layout')['text-field']).toEqual(['get', 'name']);
  });

  it('gives the more populous country the name that stays when two collide', () => {
    const sortKey = renderLayer()('data-layout')['symbol-sort-key'];
    const keyFor = (population: number) =>
      evaluateExpression(sortKey, { properties: { population } });
    expect(keyFor(1_400_000_000)).toBeLessThan(keyFor(500_000) as number);
  });

  it.each([
    [1, 25_000_000, true],
    [1, 15_000_000, false],
    [2, 2_500_000, true],
    [2, 1_500_000, false],
    [3, 250_000, true],
    [3, 150_000, false],
    [4, 0, true],
  ])('at zoom %d, a country of %d people is named: %s', (zoom, population, isNamed) => {
    const filter = renderLayer()('data-filter');
    expect(evaluateExpression(filter, { properties: { population } }, { zoom })).toBe(isNamed);
  });

  it('sits below the dots, above the land and borders', () => {
    expect(renderLayer()('data-before-id')).toBe(OVERLAYS_START_LAYER_ID);
  });

  it('writes the names in the text colour on a halo of the card colour', () => {
    const getAttribute = renderLayer();
    expect(getAttribute('data-paint')).toEqual({
      'text-color': colors.text,
      'text-halo-color': colors.card,
      'text-halo-width': 2,
    });
    expect(getAttribute('data-layout')['text-size']).toBe(11);
  });

  it('draws semibold in the page font', () => {
    expect(renderLayer()('data-layout')['text-font']).toEqual([
      'Avenir Semibold',
      'Avenir',
      'Helvetica',
      'Arial',
      'sans-serif',
    ]);
  });
});
