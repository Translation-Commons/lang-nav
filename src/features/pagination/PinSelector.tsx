import { useCallback, useMemo } from 'react';

import usePageParams from '@features/params/usePageParams';
import useFilteredEntities from '@features/transforms/filtering/useFilteredEntities';

import { EntityData } from '@entities/types/EntityTypes';

import { Button } from '@shared/ui/button';

import PaginationControls from './PaginationControls';
import usePagination from './usePagination';

const PinSelector = () => {
  const { pinned, updatePageParams } = usePageParams();
  const { filteredEntities } = useFilteredEntities({});
  const { getCurrentEntities } = usePagination<EntityData>();

  const pinnableEnts = useMemo(
    () => getCurrentEntities(filteredEntities).filter((ent) => !pinned.includes(ent.ID)),
    [getCurrentEntities, filteredEntities],
  );
  const pinnedEnts = useMemo(
    () => filteredEntities.filter((ent) => pinned.includes(ent.ID)),
    [getCurrentEntities, filteredEntities, pinned],
  );
  const togglePin = useCallback(
    (ent: EntityData) => {
      if (pinned.includes(ent.ID)) {
        updatePageParams({ pinned: pinned.filter((pin) => pin !== ent.ID) });
      } else {
        updatePageParams({ pinned: [...pinned, ent.ID] });
      }
    },
    [pinned, updatePageParams],
  );

  return (
    <div className="flex flex-wrap gap-1 line-clamp-2">
      {pinnableEnts.map((ent) => (
        <Button
          key={ent.ID}
          onClick={() => togglePin(ent)}
          variant={pinned.includes(ent.ID) ? 'default' : 'secondary'}
        >
          {ent.nameDisplay}
        </Button>
      ))}
      <PaginationControls itemCount={filteredEntities.length} />
      {pinnedEnts.map((ent) => (
        <Button key={ent.ID} onClick={() => togglePin(ent)}>
          {ent.nameDisplay}
        </Button>
      ))}
    </div>
  );
};

export default PinSelector;
