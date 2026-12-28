import type { CRS } from 'maplibre-gl';

import { getRobinsonCoordinates } from '@features/map/getRobinsonCoordinates';

const EARTH_RADIUS_METRES = 6378137;
// Snyder's scale factors for Robinson; the old map's table gives x and y as fractions of these.
const HALF_WIDTH_METRES = 0.8487 * Math.PI * EARTH_RADIUS_METRES;
const HALF_HEIGHT_METRES = 1.3523 * EARTH_RADIUS_METRES;

// The table has a row every 5° from the equator to the pole. Its y values are read back through
// the old map's function, so the table stays in one place.
const ROW_STEP_DEGREES = 5;
const ROW_LATITUDES = Array.from({ length: 19 }, (_, row) => row * ROW_STEP_DEGREES);
const ROW_HEIGHTS = ROW_LATITUDES.map((latitude) => getRobinsonCoordinates(latitude, 0).y);

// Natural Earth cuts Fiji, Russia and Antarctica at exactly ±180°, so each edge keeps its own
// side; a wrap into [-180, 180) would send +180° west and draw a band across the map.
export function wrapLongitude(longitude: number): number {
  if (longitude > 180) return longitude - 360;
  if (longitude < -180) return longitude + 360;
  return longitude;
}

// The table interpolates linearly between rows, so each band inverts exactly, without iterating.
function getLatitude(heightShare: number): number | null {
  const height = Math.abs(heightShare);
  if (height > 1) return null;
  const row = ROW_HEIGHTS.findIndex((rowHeight) => rowHeight >= height);
  if (row === 0) return 0;
  const below = ROW_HEIGHTS[row - 1];
  const fraction = (height - below) / (ROW_HEIGHTS[row] - below);
  return Math.sign(heightShare) * (ROW_LATITUDES[row - 1] + ROW_STEP_DEGREES * fraction);
}

export function createRobinsonProjection(centralLongitude: number): CRS['projection'] {
  return {
    forward([longitude, latitude]) {
      const fromCentre = wrapLongitude(longitude - centralLongitude);
      const { x, y } = getRobinsonCoordinates(latitude, fromCentre);
      return [x * HALF_WIDTH_METRES, y * HALF_HEIGHT_METRES];
    },
    inverse([easting, northing]) {
      const latitude = getLatitude(northing / HALF_HEIGHT_METRES);
      if (latitude === null) return null;
      const widthShare = getRobinsonCoordinates(latitude, 180).x;
      const fromCentre = (180 * easting) / (HALF_WIDTH_METRES * widthShare);
      if (Math.abs(fromCentre) > 180) return null;
      return [centralLongitude + fromCentre, latitude];
    },
  };
}

// MapLibre finds the edge of a world projection by searching from the centre of tile 0/0/0, so
// the square is centred on the world. The world is about half as tall as it is wide.
export const ROBINSON_TILE_MATRIX_SET = {
  origin: [-HALF_WIDTH_METRES, HALF_WIDTH_METRES] as [number, number],
  extentAtZoom0: 2 * HALF_WIDTH_METRES,
};
