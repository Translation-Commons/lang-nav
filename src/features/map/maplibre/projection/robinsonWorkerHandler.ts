import type { WorkerGlobalScopeInterface } from 'maplibre-gl';

import { parseRobinsonDefinition } from '@features/map/maplibre/projection/robinsonDefinition';
import { createRobinsonProjection } from '@features/map/maplibre/projection/robinsonProjection';

// Runs inside MapLibre's workers, which cut our GeoJSON sources into tiles there.
const workerScope = self as unknown as WorkerGlobalScopeInterface;

workerScope.setProjectionHandler((definition) => {
  const centralLongitude = parseRobinsonDefinition(definition);
  // Failing the tiles is better than drawing them somewhere plausible but wrong.
  if (centralLongitude === undefined) {
    throw new Error(`Not a Robinson definition: "${definition}"`);
  }
  return createRobinsonProjection(centralLongitude);
});
