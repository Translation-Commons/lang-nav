import { useCallback, useEffect, useState } from 'react';

import { loadRobinsonProjection } from '@features/map/maplibre/projection/loadRobinsonProjection';
import type { MapName } from '@features/map/maplibre/useMapErrors';
import usePageParams from '@features/params/usePageParams';
import type { MapProjection } from '@features/params/useStoredMapSettings';

// What the map draws, which is the chosen projection unless Robinson isn't ready. Robinson rests
// on MapLibre's experimental custom projections: until they're registered the map keeps what it
// drew (undefined before its first draw), and if they fail it draws flat. The choice stays
// Robinson, so a passing failure doesn't lose it.
function useDrawnProjection(mapName: MapName) {
  const { mapSettings, setMapSettings } = usePageParams();
  const chosen = mapSettings.projection;
  const [drawn, setDrawn] = useState<MapProjection | undefined>(
    chosen === 'robinson' ? undefined : chosen,
  );
  // Choosing Robinson again after a failure tries it again.
  const [robinsonAttempt, setRobinsonAttempt] = useState(0);
  if (chosen !== 'robinson' && drawn !== chosen) setDrawn(chosen);

  useEffect(() => {
    if (chosen !== 'robinson') return;
    let isCurrent = true;
    loadRobinsonProjection().then((isRegistered) => {
      if (isCurrent) setDrawn(isRegistered ? 'robinson' : 'flat');
    });
    return () => {
      isCurrent = false;
    };
  }, [chosen, robinsonAttempt]);

  const choose = useCallback(
    (projection: MapProjection) => {
      if (projection === 'robinson') setRobinsonAttempt((attempt) => attempt + 1);
      setMapSettings({ projection });
    },
    [setMapSettings],
  );
  const onRobinsonFailed = useCallback(
    (error: unknown) => {
      console.warn('[map]', mapName, 'Robinson failed while drawing, so the map is flat', error);
      setDrawn('flat');
    },
    [mapName],
  );
  return { drawn, choose, onRobinsonFailed };
}

export default useDrawnProjection;
