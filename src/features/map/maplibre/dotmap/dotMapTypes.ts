import type { CircleLayerSpecification, FilterSpecification } from 'maplibre-gl';

export type PointProperties = Record<string, string | number | boolean>;

export type DotPoint<P extends PointProperties = PointProperties> = {
  /** [longitude, latitude]. Longitudes past 180 keep Pacific places beside each other. */
  lngLat: [number, number];
  /** Read in paint and filters with ['get', name]. */
  properties: P;
};

/** A point under the pointer, by its position in `points`. */
export type DotHover = { index: number; clientX: number; clientY: number };

/** An extra circle layer drawn under the dots, such as a halo. */
export type DotUnderlay = {
  id: string;
  filter?: FilterSpecification;
  paint: CircleLayerSpecification['paint'];
};
