import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Feature, FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson';
import { describe, expect, it } from 'vitest';

type Countries = FeatureCollection<Polygon | MultiPolygon, { iso: string }>;

const SEAM_LONGITUDE = -169;

function readCountries(fileName: string): Countries {
  const path = join(process.cwd(), 'public/data/naturalearth', fileName);
  return JSON.parse(readFileSync(path, 'utf8'));
}

function getPolygons(feature: Feature<Polygon | MultiPolygon>): Position[][][] {
  const { geometry } = feature;
  return geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
}

function getLongitudes(polygon: Position[][]): number[] {
  return polygon.flat().map(([longitude]) => longitude);
}

function crossesSeam(polygon: Position[][]): boolean {
  const longitudes = getLongitudes(polygon);
  return Math.min(...longitudes) < SEAM_LONGITUDE && Math.max(...longitudes) > SEAM_LONGITUDE;
}

const original = readCountries('countries.geojson');
const robinson = readCountries('countries-robinson.geojson');

// Robinson centred on 11°E has its edge at -169°, where a shape crossing it would draw a band
// across the whole map.
describe('the Robinson copy of the country shapes', () => {
  it('has no polygon crossing the seam', () => {
    const crossing = robinson.features.filter((feature) => getPolygons(feature).some(crossesSeam));
    expect(crossing.map((feature) => feature.properties.iso)).toEqual([]);
  });

  it('differs from the original only in the US and Antarctica', () => {
    const changed = robinson.features
      .filter(
        (feature, index) => JSON.stringify(feature) !== JSON.stringify(original.features[index]),
      )
      .map((feature) => feature.properties.iso);
    expect(robinson.features.map((feature) => feature.properties.iso)).toEqual(
      original.features.map((feature) => feature.properties.iso),
    );
    expect(changed).toEqual(['AQ', 'US']);
  });

  it.each([
    ['AQ', 1],
    ['US', 2],
  ])('cuts each crossing polygon of %s in two (%i more pieces)', (iso, addedPieces) => {
    const byIso = (countries: Countries) =>
      getPolygons(countries.features.find((feature) => feature.properties.iso === iso)!);
    expect(byIso(robinson)).toHaveLength(byIso(original).length + addedPieces);
  });

  // MapLibre draws the piece west of the seam on the map's east edge, so it is moved a world
  // east, where its cut edge is 191°: the same edge as the dots there.
  it('moves the pieces west of the seam a world east', () => {
    const longitudes = robinson.features.flatMap((feature) =>
      getPolygons(feature).flatMap(getLongitudes),
    );
    const cutEdge = longitudes.filter((longitude) => longitude === SEAM_LONGITUDE + 360);
    expect(cutEdge.length).toBeGreaterThan(0);
    expect(Math.max(...longitudes)).toBe(SEAM_LONGITUDE + 360);
  });
});
