import React, { useCallback } from 'react';

import { useDataContext } from '@features/data/context/useDataContext';
import usePageParams from '@features/params/usePageParams';
import { sortByPopulation } from '@features/transforms/sorting/sort';

import { Button } from '@shared/ui/button';

const SortPinsButton: React.FC = () => {
  const { pinned, updatePageParams, pinnedOnly } = usePageParams();
  const { getLanguage } = useDataContext();
  const onClearClick = () => updatePageParams({ pinned: [], pinnedOnly: false });
  const onSortPinsClick = useCallback(() => {
    const langs = pinned
      .map((pin) => getLanguage(pin))
      .filter((lang) => lang != null)
      .sort(sortByPopulation);
    updatePageParams({ pinned: langs.map((lang) => lang.ID) });
  }, [updatePageParams, pinned]);

  if (pinned.length === 0) return null;

  return (
    <>
      <div className="text-right">Pinned entities</div>
      <Button
        aria-label="Pinned only"
        onClick={() => updatePageParams({ pinnedOnly: !pinnedOnly })}
        variant={pinnedOnly ? 'active' : 'outline'}
      >
        Show pinned only
      </Button>
      <Button aria-label="Sort pinned cards" onClick={onSortPinsClick} variant="outline">
        Sort pins
      </Button>
      <Button aria-label="Clear all pinned cards" onClick={onClearClick} variant="destructive">
        Clear all pins
      </Button>
    </>
  );
};

export default SortPinsButton;
