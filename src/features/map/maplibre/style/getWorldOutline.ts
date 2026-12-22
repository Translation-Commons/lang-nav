import type { Feature, Polygon } from 'geojson';

import {
  ROBINSON_EAST_EDGE,
  ROBINSON_WEST_EDGE,
} from '@features/map/maplibre/projection/robinsonDefinition';

// MapLibre joins the points with straight lines on screen. Robinson's edges curve, so they get a
// point every degree; its poles are straight lines.
const LATITUDES = Array.from({ length: 181 }, (_, index) => index - 90);

// The whole world in Robinson, drawn in the ocean colour so the page tint around it shows its
// outline, as around the globe.
export function getWorldOutline(): Feature<Polygon> {
  const eastEdgeNorthward = LATITUDES.map((latitude) => [ROBINSON_EAST_EDGE, latitude]);
  const westEdgeSouthward = [...LATITUDES]
    .reverse()
    .map((latitude) => [ROBINSON_WEST_EDGE, latitude]);
  const ring = [...eastEdgeNorthward, ...westEdgeSouthward, eastEdgeNorthward[0]];
  return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } };
}
