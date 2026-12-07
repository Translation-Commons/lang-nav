import type { Map as MapLibreMap } from 'maplibre-gl';

// Screenshot tests can't see inside the WebGL canvas, so data-map-idle="true" tells them when
// everything is drawn and nothing is moving or loading.
function markMapIdle(map: MapLibreMap) {
  const element = map.getContainer();
  const setIdle = (isIdle: boolean) => (element.dataset.mapIdle = String(isIdle));
  setIdle(false);
  map.on('idle', () => setIdle(true));
  map.on('dataloading', () => setIdle(false));
  map.on('movestart', () => setIdle(false));
}

export default markMapIdle;
