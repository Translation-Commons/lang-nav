import type { LngLatBounds, LngLatBoundsLike } from 'maplibre-gl';

export type GeoBounds = { west: number; south: number; east: number; north: number };

export function toMapLibreBounds({ west, south, east, north }: GeoBounds): LngLatBoundsLike {
  return [
    [west, south],
    [east, north],
  ];
}

export function fromMapLibreBounds(bounds: LngLatBounds): GeoBounds {
  return {
    west: bounds.getWest(),
    south: bounds.getSouth(),
    east: bounds.getEast(),
    north: bounds.getNorth(),
  };
}
