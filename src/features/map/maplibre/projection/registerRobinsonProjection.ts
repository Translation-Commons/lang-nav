import { addProjection, importScriptInWorkers, removeProjection } from 'maplibre-gl';

import {
  getRobinsonDefinition,
  ROBINSON_PROJECTION_NAME,
} from '@features/map/maplibre/projection/robinsonDefinition';
import {
  createRobinsonProjection,
  ROBINSON_TILE_MATRIX_SET,
} from '@features/map/maplibre/projection/robinsonProjection';
import handlerUrl from '@features/map/maplibre/projection/robinsonWorkerHandler?worker&url';
// Registering starts MapLibre's workers, which may happen before any map has set them up.
import '@features/map/maplibre/style/setUpMapLibre';

// MapLibre imports a URL ending in .mjs straight into the workers. Any other URL it fetches and,
// seeing `import`, runs from a blob URL, where Vite's dev imports (`/node_modules/...`) can't
// resolve. The fragment never reaches the server.
const HANDLER_MODULE_URL = `${handlerUrl}#handler.mjs`;

let handlerImport: Promise<void> | undefined;

// The CRS rests on MapLibre's experimental custom projections, so this reports failure rather
// than throwing: a map that can't have Robinson keeps its own projection.
export async function registerRobinsonProjection(centralLongitude: number): Promise<boolean> {
  try {
    // GeoJSON is tiled in the workers, so they need the handler before any map uses the CRS.
    handlerImport ??= importScriptInWorkers(HANDLER_MODULE_URL).catch((error: unknown) => {
      // A failed load (say, offline) shouldn't rule Robinson out for the rest of the visit.
      handlerImport = undefined;
      throw error;
    });
    await handlerImport;
    // MapLibre refuses a name registered twice, which a second call or a hot reload would do.
    removeProjection(ROBINSON_PROJECTION_NAME);
    addProjection({
      name: ROBINSON_PROJECTION_NAME,
      projection: createRobinsonProjection(centralLongitude),
      tileMatrixSet: ROBINSON_TILE_MATRIX_SET,
      definition: getRobinsonDefinition(centralLongitude),
    });
    return true;
  } catch (error) {
    console.warn('[map]', 'Robinson projection unavailable, maps draw flat instead', error);
    return false;
  }
}
