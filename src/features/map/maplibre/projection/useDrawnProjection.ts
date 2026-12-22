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
  // A failure draws flat while the choice stays Robinson, so it mustn't read as still loading.
  const [hasRobinsonFailed, setHasRobinsonFailed] = useState(false);
  // Choosing Robinson again after a failure tries it again.
  const [robinsonAttempt, setRobinsonAttempt] = useState(0);
  if (chosen !== 'robinson' && drawn !== chosen) setDrawn(chosen);
  if (chosen !== 'robinson' && hasRobinsonFailed) setHasRobinsonFailed(false);

  const settleRobinson = useCallback((isRegistered: boolean) => {
    setDrawn(isRegistered ? 'robinson' : 'flat');
    setHasRobinsonFailed(!isRegistered);
  }, []);
  useRobinsonRegistration(chosen === 'robinson', robinsonAttempt, settleRobinson);

  const choose = useCallback(
    (projection: MapProjection) => {
      if (projection === 'robinson') setRobinsonAttempt((attempt) => attempt + 1);
      setHasRobinsonFailed(false);
      setMapSettings({ projection });
    },
    [setMapSettings],
  );
  const onRobinsonFailed = useCallback(
    (error: unknown) => {
      console.warn('[map]', mapName, 'Robinson failed while drawing, so the map is flat', error);
      settleRobinson(false);
    },
    [mapName, settleRobinson],
  );
  const isRobinsonLoading = chosen === 'robinson' && drawn !== 'robinson' && !hasRobinsonFailed;
  return { drawn, isRobinsonLoading, choose, onRobinsonFailed };
}

// A registration that finishes after the choice changed is dropped.
function useRobinsonRegistration(
  isChosen: boolean,
  attempt: number,
  settle: (isRegistered: boolean) => void,
) {
  useEffect(() => {
    if (!isChosen) return;
    let isCurrent = true;
    loadRobinsonProjection().then((isRegistered) => {
      if (isCurrent) settle(isRegistered);
    });
    return () => {
      isCurrent = false;
    };
  }, [isChosen, attempt, settle]);
}

export default useDrawnProjection;
