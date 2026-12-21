import type { FeatureCollection, Point } from 'geojson';
import { useMemo } from 'react';

import type { DotPoint, PointProperties } from './dotMapTypes';
import { DOT_INDEX_PROPERTY } from './dotPaint';

/** GeoJSON for the points, each tagged with its index so events can map back to it. */
export default function useDotFeatures<P extends PointProperties>(
  points: DotPoint<P>[],
): FeatureCollection<Point> {
  return useMemo(
    (): FeatureCollection<Point> => ({
      type: 'FeatureCollection',
      features: points.map((p, i) => ({
        type: 'Feature',
        id: i,
        geometry: { type: 'Point', coordinates: p.lngLat },
        properties: { ...p.properties, [DOT_INDEX_PROPERTY]: i },
      })),
    }),
    [points],
  );
}
