import { describe, expect, it } from 'vitest';

import { getRobinsonCoordinatesShifted } from '@features/map/getRobinsonCoordinates';
import {
  createRobinsonProjection,
  ROBINSON_TILE_MATRIX_SET,
  wrapLongitude,
} from '@features/map/maplibre/projection/robinsonProjection';

import type { LanguageData } from '@entities/language/LanguageTypes';
import { EntityType } from '@entities/types/EntityTypes';

const EARTH_RADIUS_METRES = 6378137;
// Snyder's Robinson scale: the equator is 0.8487πR long each way and a pole is 1.3523R from it.
const HALF_WIDTH_METRES = 0.8487 * Math.PI * EARTH_RADIUS_METRES;
const HALF_HEIGHT_METRES = 1.3523 * EARTH_RADIUS_METRES;
// Within a millimetre on a map tens of thousands of kilometres wide.
const METRE_DIGITS = 3;
const DEGREE_DIGITS = 9;

function expectRoundTrip(centralLongitude: number, longitude: number, latitude: number) {
  const projection = createRobinsonProjection(centralLongitude);
  const back = projection.inverse(projection.forward([longitude, latitude]));
  expect(back).not.toBeNull();
  expect(back![0]).toBeCloseTo(longitude, DEGREE_DIGITS);
  expect(back![1]).toBeCloseTo(latitude, DEGREE_DIGITS);
}

describe('wrapLongitude', () => {
  it('keeps both ±180° on their own side, since Natural Earth cuts Fiji and Russia there', () => {
    expect(wrapLongitude(180)).toBe(180);
    expect(wrapLongitude(-180)).toBe(-180);
  });

  it('moves only longitudes past 180° to the other side', () => {
    expect(wrapLongitude(190)).toBe(-170);
    expect(wrapLongitude(-191)).toBe(169);
    expect(wrapLongitude(42)).toBe(42);
  });
});

describe('createRobinsonProjection: forward', () => {
  const projection = createRobinsonProjection(0);

  it('puts the centre of the map at 0, 0', () => {
    expect(projection.forward([0, 0])).toEqual([0, 0]);
  });

  it("matches Snyder's table at the equator's ends and the poles", () => {
    expect(projection.forward([180, 0])[0]).toBeCloseTo(HALF_WIDTH_METRES, METRE_DIGITS);
    expect(projection.forward([-180, 0])[0]).toBeCloseTo(-HALF_WIDTH_METRES, METRE_DIGITS);
    expect(projection.forward([0, 90])[1]).toBeCloseTo(HALF_HEIGHT_METRES, METRE_DIGITS);
    expect(projection.forward([0, -90])[1]).toBeCloseTo(-HALF_HEIGHT_METRES, METRE_DIGITS);
    // The table's row for 45°: the parallel is 0.8962 of the equator, 0.5571 of the way up.
    const [x, y] = projection.forward([180, 45]);
    expect(x).toBeCloseTo(0.8962 * HALF_WIDTH_METRES, METRE_DIGITS);
    expect(y).toBeCloseTo(0.5571 * HALF_HEIGHT_METRES, METRE_DIGITS);
  });

  it('keeps shapes cut at ±180° on their own edge, so Fiji draws no band across the map', () => {
    expect(projection.forward([180, -17])[0]).toBeGreaterThan(0);
    expect(projection.forward([-180, -17])[0]).toBeLessThan(0);
  });

  it('moves the seam with the centre longitude', () => {
    const centredEast = createRobinsonProjection(11);
    expect(centredEast.forward([11, 0])).toEqual([0, 0]);
    expect(centredEast.forward([191, 0])[0]).toBeCloseTo(HALF_WIDTH_METRES, METRE_DIGITS);
    expect(centredEast.forward([-169, 0])[0]).toBeCloseTo(-HALF_WIDTH_METRES, METRE_DIGITS);
    // Just west of the seam is the map's east edge, where the old map puts the Aleutians.
    expect(centredEast.forward([-170, 52])[0]).toBeGreaterThan(0);
  });
});

describe("createRobinsonProjection: the old map's coordinates", () => {
  // The old map draws in Robinson centred 11° east, scaled to about -1..1 on both axes.
  const projection = createRobinsonProjection(11);
  const place = (latitude: number, longitude: number) =>
    ({ type: EntityType.Language, latitude, longitude }) as LanguageData;

  it.each([
    ['London', 51.5, -0.1],
    ['Tokyo', 35.7, 139.7],
    ['Lima', -12, -77],
    ['Cape Town', -33.9, 18.4],
    ['Reykjavík', 64.1, -21.9],
    ['Samoa, past the seam', -13.8, -172],
    ['Nuuk', 64.2, -51.7],
  ])('places %s where the old map does', (_, latitude, longitude) => {
    const old = getRobinsonCoordinatesShifted(place(latitude, longitude));
    const [x, y] = projection.forward([longitude, latitude]);
    expect(x / HALF_WIDTH_METRES).toBeCloseTo(old.x, DEGREE_DIGITS);
    expect(y / HALF_HEIGHT_METRES).toBeCloseTo(old.y, DEGREE_DIGITS);
  });
});

describe('createRobinsonProjection: inverse', () => {
  it.each([0, 11])('round-trips a grid over the whole world, centred on %s°', (centre) => {
    for (let longitude = centre - 180; longitude <= centre + 180; longitude += 15) {
      for (let latitude = -90; latitude <= 90; latitude += 7.5) {
        expectRoundTrip(centre, longitude, latitude);
      }
    }
  });

  it('round-trips both edges of the map, at the seam', () => {
    for (const latitude of [-60, 0, 30, 66]) {
      expectRoundTrip(0, 180, latitude);
      expectRoundTrip(0, -180, latitude);
      expectRoundTrip(11, 191, latitude);
      expectRoundTrip(11, -169, latitude);
    }
  });

  it('round-trips the poles, which are lines in Robinson, not points', () => {
    for (const longitude of [-150, -20, 0, 75, 179]) {
      expectRoundTrip(0, longitude, 90);
      expectRoundTrip(0, longitude, -90);
    }
  });

  it("round-trips on and around each of the table's 5° rows", () => {
    for (let row = 0; row <= 90; row += 5) {
      for (const latitude of [row - 0.001, row, row + 0.001].filter(
        (candidate) => candidate >= 0 && candidate <= 90,
      )) {
        expectRoundTrip(0, 100, latitude);
        expectRoundTrip(0, -100, -latitude);
      }
    }
  });

  it("has no answer outside the world's outline", () => {
    const projection = createRobinsonProjection(0);
    expect(projection.inverse([0, HALF_HEIGHT_METRES * 1.01])).toBeNull();
    expect(projection.inverse([0, -HALF_HEIGHT_METRES * 1.01])).toBeNull();
    expect(projection.inverse([HALF_WIDTH_METRES * 1.01, 0])).toBeNull();
    // Near the poles the outline is narrower than the equator.
    expect(projection.inverse([HALF_WIDTH_METRES * 0.9, HALF_HEIGHT_METRES * 0.99])).toBeNull();
  });
});

describe('ROBINSON_TILE_MATRIX_SET', () => {
  it('is a square centred on the world, as MapLibre expects for a world projection', () => {
    const { origin, extentAtZoom0 } = ROBINSON_TILE_MATRIX_SET;
    expect(origin[0]).toBeCloseTo(-HALF_WIDTH_METRES, METRE_DIGITS);
    expect(origin[1]).toBeCloseTo(HALF_WIDTH_METRES, METRE_DIGITS);
    expect(extentAtZoom0).toBeCloseTo(2 * HALF_WIDTH_METRES, METRE_DIGITS);
    expect(extentAtZoom0 / 2).toBeGreaterThan(HALF_HEIGHT_METRES);
  });
});
