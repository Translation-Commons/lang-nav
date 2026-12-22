import type { FeatureCollection, Point } from 'geojson';
import type { ExpressionSpecification } from 'maplibre-gl';

import type { DotProperties } from '@features/map/maplibre/dots/buildDotFeatures';
import type { GeoBounds } from '@features/map/maplibre/view/geoBounds';

// The map repeats sideways, so a place can be on screen one world to the left or right.
const WORLD_OFFSETS = [0, -360, 360];
const HOVER_SCALE = 1.5;

function isInView([longitude, latitude]: number[], view: GeoBounds): boolean {
  const { west, south, east, north } = view;
  if (latitude < south || latitude > north) return false;
  return WORLD_OFFSETS.some((offset) => {
    const shifted = longitude + offset;
    return shifted >= west && shifted <= east;
  });
}

// The lowest `order` a dot needs to show so that at most `limit` dots are in view. Counting from
// the most important, zooming in only adds dots: one that made the cut for a bigger area ranks at
// least as high in a smaller one. 0 shows everything. `isOnScreen` checks the dots inside the
// view's box when the box is bigger than the screen.
export function getMinOrderInView(
  dots: FeatureCollection<Point, DotProperties>,
  view: GeoBounds,
  limit: number,
  isOnScreen: (coordinates: number[]) => boolean = () => true,
): number {
  if (limit < 1) return 0;
  let inView = 0;
  // Dots are in drawing order, least important first, so read them from the end.
  for (let index = dots.features.length - 1; index >= 0; index -= 1) {
    const dot = dots.features[index];
    const { coordinates } = dot.geometry;
    if (!isInView(coordinates, view) || !isOnScreen(coordinates)) continue;
    inView += 1;
    if (inView === limit) return dot.properties.order;
  }
  return 0;
}

export const isHovered: ExpressionSpecification = ['boolean', ['feature-state', 'hover'], false];

function isRevealed(minOrder: number): ExpressionSpecification {
  return ['>=', ['get', 'order'], minOrder];
}

// Hidden dots get no size rather than leaving the data. MapLibre still lays the dots out again in
// its worker when this changes, but without the data being sent to it again.
export function getRevealedDotPaint(minOrder: number, mapUnitPx: number) {
  const radius: ExpressionSpecification = [
    '*',
    ['get', 'radius'],
    ['case', isHovered, HOVER_SCALE * mapUnitPx, mapUnitPx],
  ];
  return {
    'circle-radius': ['case', isRevealed(minOrder), radius, 0] as ExpressionSpecification,
    'circle-stroke-width': [
      'case',
      isRevealed(minOrder),
      ['*', ['get', 'strokeWidth'], mapUnitPx],
      0,
    ] as ExpressionSpecification,
  };
}

export function getRevealedLabelFilter(minOrder: number): ExpressionSpecification {
  return ['all', ['!=', ['get', 'label'], ''], isRevealed(minOrder)];
}
