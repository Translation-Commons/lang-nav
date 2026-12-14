import type { Map as MapLibreMap } from 'maplibre-gl';

// MapLibre asks the browser to give a lost context back, which normally takes a moment. 3 seconds
// leaves room for a slow GPU reset without leaving people looking at a blank map for long.
const RESTORE_WAIT_MS = 3000;

function watchWebGLContext(
  map: MapLibreMap,
  { onLost, onNotRestored }: { onLost: () => void; onNotRestored: () => void },
) {
  let restoreTimer: ReturnType<typeof setTimeout> | undefined;
  const stopWaiting = () => clearTimeout(restoreTimer);
  map.on('webglcontextlost', () => {
    onLost();
    restoreTimer = setTimeout(onNotRestored, RESTORE_WAIT_MS);
  });
  map.on('webglcontextrestored', stopWaiting);
  map.on('remove', stopWaiting);
}

export default watchWebGLContext;
