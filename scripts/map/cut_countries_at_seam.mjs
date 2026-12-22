// Writes the Robinson copy of the country shapes. The Robinson map is centred on 11°E like the old
// map, so its edge runs down -169°, through the Bering Strait. A shape crossing that line would
// draw a band across the whole map, so each one is cut in two there (only the US and Antarctica
// cross it). The piece west of the line moves a world east, since MapLibre draws it on the map's
// east edge.
//
// Usage: node scripts/map/cut_countries_at_seam.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const SOURCE = 'public/data/naturalearth/countries.geojson';
const TARGET = 'public/data/naturalearth/countries-robinson.geojson';
const SEAM_LONGITUDE = -169;
// The source rounds coordinates to 3 decimals (about 100 m).
const roundCoordinate = (value) => Math.round(value * 1000) / 1000;

function crossesSeam(polygon) {
  const longitudes = polygon.flat().map(([longitude]) => longitude);
  return Math.min(...longitudes) < SEAM_LONGITUDE && Math.max(...longitudes) > SEAM_LONGITUDE;
}

function getSeamCrossing([fromLongitude, fromLatitude], [toLongitude, toLatitude]) {
  const share = (SEAM_LONGITUDE - fromLongitude) / (toLongitude - fromLongitude);
  return [SEAM_LONGITUDE, roundCoordinate(fromLatitude + share * (toLatitude - fromLatitude))];
}

// Sutherland–Hodgman against one side of the seam. Returns null when nothing of the ring is left.
function clipRing(ring, keepWest) {
  const isKept = ([longitude]) =>
    keepWest ? longitude <= SEAM_LONGITUDE : longitude >= SEAM_LONGITUDE;
  const clipped = [];
  for (let index = 0; index < ring.length - 1; index += 1) {
    const from = ring[index];
    const to = ring[index + 1];
    if (isKept(from)) clipped.push(from);
    if (isKept(from) !== isKept(to)) clipped.push(getSeamCrossing(from, to));
  }
  if (clipped.length < 3) return null;
  return [...clipped, clipped[0]];
}

function moveWorldEast(ring) {
  return ring.map(([longitude, latitude]) => [longitude + 360, latitude]);
}

function cutPolygon(polygon) {
  return [true, false].flatMap((keepWest) => {
    const [outer, ...holes] = polygon.map((ring) => clipRing(ring, keepWest));
    if (!outer) return [];
    const rings = [outer, ...holes.filter(Boolean)];
    return [keepWest ? rings.map(moveWorldEast) : rings];
  });
}

function cutFeature(feature) {
  const { geometry } = feature;
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  if (!polygons.some(crossesSeam)) return feature;
  const coordinates = polygons.flatMap((polygon) =>
    crossesSeam(polygon) ? cutPolygon(polygon) : [polygon],
  );
  return { ...feature, geometry: { type: 'MultiPolygon', coordinates } };
}

const countries = JSON.parse(readFileSync(SOURCE, 'utf8'));
const cut = { ...countries, features: countries.features.map(cutFeature) };
writeFileSync(TARGET, JSON.stringify(cut));
const changed = cut.features.filter((feature, index) => feature !== countries.features[index]);
console.log(
  `Cut ${changed.map((feature) => feature.properties.iso).join(', ')} at ${SEAM_LONGITUDE}°`,
);
