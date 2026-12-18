import type { DataDrivenPropertyValueSpecification, ExpressionSpecification } from 'maplibre-gl';

// Type-only imports, so pages can build paint without pulling MapLibre into their bundle.

/** Feature property holding each point's position in the `points` array. */
export const DOT_INDEX_PROPERTY = '_index';

/** A circle radius that grows as the map zooms in, so dense areas can be pulled apart. */
export function zoomedRadius(
  radius: ExpressionSpecification | number,
): DataDrivenPropertyValueSpecification<number> {
  return ['interpolate', ['exponential', 1.5], ['zoom'], 0, radius, 6, ['*', radius, 4]];
}

/** Picks a colour by a numeric or string property, like a lookup table. */
export function colorByProperty(
  property: string,
  colors: Record<string | number, string>,
  fallback: string,
): ExpressionSpecification {
  const pairs = Object.entries(colors).flatMap(([key, color]) => [
    Number.isNaN(Number(key)) ? key : Number(key),
    color,
  ]);
  return ['match', ['get', property], ...pairs, fallback] as unknown as ExpressionSpecification;
}
