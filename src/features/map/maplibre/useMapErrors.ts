import type { ErrorEvent, Map as MapLibreMap } from 'maplibre-gl';
import { useState } from 'react';

import watchWebGLContext from '@features/map/maplibre/view/watchWebGLContext';

export type MapName = 'main' | 'details' | 'dashboard';

// Errors that leave no working map are rethrown during render, so MapErrorBoundary shows them.
// react-map-gl reports a map it couldn't create through onError with no target, not by throwing;
// MapLibre reports a lost WebGL context it couldn't restore as a GPUInitializationError.
function useMapErrors(mapName: MapName) {
  const [fatalError, setFatalError] = useState<ErrorEvent['error']>();
  if (fatalError) throw fatalError;

  const fail = (what: string, error: ErrorEvent['error']) => {
    console.error('[map]', mapName, what, error);
    setFatalError(error);
  };
  const onError = ({ error, target }: Pick<ErrorEvent, 'error' | 'target'>) => {
    if (!target) return fail('could not create the map', error);
    if ((error as Error).name === 'GPUInitializationError') {
      return fail('could not restore WebGL', error);
    }
    console.error('[map]', mapName, 'map error', error);
  };
  const watchContext = (map: MapLibreMap) =>
    watchWebGLContext(map, {
      onLost: () => console.error('[map]', mapName, 'WebGL context lost'),
      onNotRestored: () => {
        console.error('[map]', mapName, 'WebGL context was not restored');
        setFatalError(new Error('WebGL context was not restored'));
      },
    });

  return { onError, watchContext };
}

export default useMapErrors;
