import { describe, expect, it, vi } from 'vitest';

import buildDotFeatures from '@features/map/maplibre/dots/buildDotFeatures';
import {
  getMinOrderInView,
  getRevealedDotPaint,
  getRevealedLabelFilter,
} from '@features/map/maplibre/dots/revealDots';
import type { GeoBounds } from '@features/map/maplibre/view/geoBounds';
import Field from '@features/transforms/fields/Field';

import { evaluateExpression } from './evaluateExpression';
import { makeTerritory } from './mapTestEntities';

vi.mock('@features/map/maplibre/style/resolveCssColor', () => ({
  resolveCssColor: (color: string) => color,
}));

const world: GeoBounds = { west: -180, south: -85, east: 180, north: 85 };
const africa: GeoBounds = { west: -20, south: -35, east: 55, north: 38 };

const dotOptions = {
  sizeScalar: 1,
  getScale: () => 1,
  getColor: null,
  outlineColor: 'blue',
  labelField: Field.None,
};

// Most important first, as the map's results come.
const dots = buildDotFeatures(
  [
    makeTerritory('NG', { latitude: 9, longitude: 8 }),
    makeTerritory('IN', { latitude: 22, longitude: 79 }),
    makeTerritory('XX'),
    makeTerritory('KE', { latitude: 0.5, longitude: 38 }),
    makeTerritory('GH', { latitude: 8, longitude: -1 }),
  ],
  dotOptions,
);

// Most important first, the reverse of the order the dots are drawn in.
function shownIds(view: GeoBounds, limit: number, features = dots): string[] {
  const minOrder = getMinOrderInView(features, view, limit);
  return features.features
    .filter((dot) => dot.properties.order >= minOrder)
    .map((dot) => dot.properties.id)
    .reverse();
}

describe('getMinOrderInView', () => {
  it('keeps the most important dots in view, up to the limit', () => {
    expect(shownIds(world, 2)).toEqual(['NG', 'IN']);
    // India is out of view, so Kenya takes the second place in Africa.
    expect(shownIds(africa, 2).filter((id) => id !== 'IN')).toEqual(['NG', 'KE']);
  });

  it('only ever adds dots when zooming into an area', () => {
    const zoomedOut = shownIds(world, 2);
    const zoomedIn = shownIds(africa, 2);
    zoomedOut.forEach((id) => expect(zoomedIn).toContain(id));
    expect(zoomedIn).toContain('KE');
  });

  it('shows everything when there is no limit or fewer dots than the limit in view', () => {
    expect(getMinOrderInView(dots, africa, 0)).toBe(0);
    expect(getMinOrderInView(dots, africa, -1)).toBe(0);
    expect(getMinOrderInView(dots, africa, 10)).toBe(0);
    expect(getMinOrderInView({ type: 'FeatureCollection', features: [] }, world, 2)).toBe(0);
  });

  it('counts places on the repeated world to either side', () => {
    // Longitudes 365 to 450 on the next world are 5 to 90 on this one: Nigeria, India, Kenya.
    const viewOnNextWorld: GeoBounds = { west: 365, south: -10, east: 450, north: 40 };
    expect(shownIds(viewOnNextWorld, 3)).toEqual(['NG', 'IN', 'KE']);
  });
});

// Robinson's meridians curve, so its lng/lat box reaches past the screen's corners.
describe('getMinOrderInView with a check for the screen', () => {
  it('passes over dots inside the box but off the screen', () => {
    const offScreen = new Set([8]);
    const isOnScreen = ([longitude]: number[]) => !offScreen.has(longitude);
    const minOrder = getMinOrderInView(dots, africa, 2, isOnScreen);
    const shown = dots.features.filter((dot) => dot.properties.order >= minOrder);
    // Nigeria (8°E) is off the screen, so Kenya and Ghana take the two places in Africa.
    expect(shown.map((dot) => dot.properties.id)).toEqual(expect.arrayContaining(['KE', 'GH']));
    expect(minOrder).toBe(
      dots.features.find((dot) => dot.properties.id === 'GH')!.properties.order,
    );
  });
});

// On a globe, getBounds is the centre plus or minus how far the map can see, so west can be
// below -180 or east above 180. Once a pole is on screen it covers every longitude.
describe('getMinOrderInView with globe-shaped bounds', () => {
  const pacificDots = buildDotFeatures(
    [
      makeTerritory('WS', { latitude: -14, longitude: -172 }),
      makeTerritory('FJ', { latitude: -18, longitude: 178 }),
      makeTerritory('IN', { latitude: 22, longitude: 79 }),
    ],
    dotOptions,
  );
  const wholeGlobe: GeoBounds = { west: -180, south: -90, east: 180, north: 90 };

  it('counts places past 180° when the globe faces the Pacific from Asia', () => {
    const fromAsia: GeoBounds = { west: 30, south: -70, east: 210, north: 70 };
    expect(getMinOrderInView(pacificDots, fromAsia, 2)).toBe(
      getMinOrderInView(pacificDots, world, 2),
    );
    expect(shownIds(fromAsia, 3, pacificDots)).toEqual(['WS', 'FJ', 'IN']);
  });

  it('counts places past -180° when the globe faces the Pacific from America', () => {
    const fromAmerica: GeoBounds = { west: -250, south: -70, east: -70, north: 70 };
    // Samoa and Fiji are in view, India on the far side is not.
    expect(getMinOrderInView(pacificDots, fromAmerica, 2)).toBe(2);
  });

  it('ranks across the whole world while a pole is on screen', () => {
    expect(shownIds(wholeGlobe, 2)).toEqual(['NG', 'IN']);
  });

  it('reveals more dots when zooming from the whole globe into India', () => {
    const india: GeoBounds = { west: 60, south: 0, east: 100, north: 40 };
    expect(shownIds(wholeGlobe, 1)).toEqual(['NG']);
    expect(shownIds(india, 1)).toEqual(['NG', 'IN']);
  });
});

describe('getRevealedDotPaint', () => {
  const paint = getRevealedDotPaint(3, 2);
  const shown = { properties: { order: 5, radius: 2, strokeWidth: 1 } };
  const hidden = { properties: { order: 2, radius: 2, strokeWidth: 1 } };

  it('draws revealed dots at their size in pixels, bigger when hovered', () => {
    expect(evaluateExpression(paint['circle-radius'], shown)).toBe(4);
    expect(evaluateExpression(paint['circle-radius'], { ...shown, state: { hover: true } })).toBe(
      6,
    );
    expect(evaluateExpression(paint['circle-stroke-width'], shown)).toBe(2);
  });

  it('gives dots below the cut-off no size, so they disappear without reloading the data', () => {
    expect(evaluateExpression(paint['circle-radius'], hidden)).toBe(0);
    expect(evaluateExpression(paint['circle-stroke-width'], hidden)).toBe(0);
  });
});

describe('getRevealedLabelFilter', () => {
  const filter = getRevealedLabelFilter(3);

  it('labels only revealed dots that have a label', () => {
    expect(evaluateExpression(filter, { properties: { order: 5, label: 'Hausa' } })).toBe(true);
    expect(evaluateExpression(filter, { properties: { order: 2, label: 'Hausa' } })).toBe(false);
    expect(evaluateExpression(filter, { properties: { order: 5, label: '' } })).toBe(false);
  });
});
