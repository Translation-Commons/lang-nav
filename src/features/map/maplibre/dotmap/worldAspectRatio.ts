import { WORLD_BOUNDS } from '@features/map/maplibre/view/zoomLimits';

/** Distance from the equator in Web Mercator units, the projection MapLibre draws with. */
function mercatorY(latitude: number): number {
  return Math.log(Math.tan(Math.PI / 4 + (latitude * Math.PI) / 360));
}

const [[west, south], [east, north]] = WORLD_BOUNDS;

/** Width over height of WORLD_BOUNDS on the map, so a box this shape fits the world exactly. */
export const WORLD_ASPECT_RATIO =
  ((east - west) * Math.PI) / 180 / (mercatorY(north) - mercatorY(south));
