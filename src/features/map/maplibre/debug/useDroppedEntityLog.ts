import { useEffect, useRef } from 'react';

import DrawableData from '@features/map/DrawableData';
import getDroppedEntities from '@features/map/maplibre/debug/getDroppedEntities';
import type { MapName } from '@features/map/maplibre/useMapErrors';
import usePageParams from '@features/params/usePageParams';

import { EntityData } from '@entities/types/EntityTypes';

const IDS_SHOWN = 5;

type Options = {
  entities: EntityData[];
  drawableEntities: DrawableData[];
  shapeIds?: Set<string>;
};

// One console.debug line per reason entities are left off the map. A line is only written again
// when its IDs change, since the entity arrays are rebuilt on many renders that change nothing.
function useDroppedEntityLog(mapName: MapName, { entities, drawableEntities, shapeIds }: Options) {
  const { entType } = usePageParams();
  const loggedIds = useRef(new Map<string, string>());

  useEffect(() => {
    const dropped = getDroppedEntities({ entities, drawableEntities, entType, shapeIds });
    const reasons = new Set(dropped.map(({ reason }) => reason));
    loggedIds.current.forEach(
      (_, reason) => !reasons.has(reason) && loggedIds.current.delete(reason),
    );

    dropped.forEach(({ reason, ids }) => {
      const key = [...ids].sort().join(',');
      if (loggedIds.current.get(reason) === key) return;
      loggedIds.current.set(reason, key);
      const preview = ids.slice(0, IDS_SHOWN).join(', ') + (ids.length > IDS_SHOWN ? ', …' : '');
      console.debug('[map]', mapName, `${reason} (${ids.length}):`, preview);
    });
  }, [mapName, entities, drawableEntities, entType, shapeIds]);
}

export default useDroppedEntityLog;
