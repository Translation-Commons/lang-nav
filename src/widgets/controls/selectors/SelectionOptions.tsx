import React, { useCallback } from 'react';

import { useDataContext } from '@features/data/context/useDataContext';
import { SelectionBehavior } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';
import { sortByPopulation } from '@features/transforms/sorting/sort';

import { EntityType } from '@entities/types/EntityTypes';

import { getNumericEnumValues } from '@shared/lib/enumUtils';
import { toSentenceCase } from '@shared/lib/stringUtils';
import { Button } from '@shared/ui/button';
import EnumDropdown from '@shared/ui/EnumDropdown';

const SelectionOptions: React.FC = () => {
  const { pinned, updatePageParams, selectionBehavior, entType } = usePageParams();
  const { getLanguage } = useDataContext();
  const onClearClick = useCallback(
    () =>
      updatePageParams({
        pinned: [],
        // Remove the filter only selection behavior if it is active
        selectionBehavior:
          selectionBehavior !== SelectionBehavior.FilterOnly
            ? selectionBehavior
            : SelectionBehavior.SortFirst,
      }),
    [updatePageParams, selectionBehavior],
  );
  const onValidateClick = useCallback(() => {
    const langs = pinned
      .map((pin) => getLanguage(pin))
      .filter((lang) => lang != null)
      .sort(sortByPopulation);
    updatePageParams({ pinned: langs.map((lang) => lang.ID) });
  }, [updatePageParams, pinned]);

  if (pinned.length === 0) return null;

  return (
    <>
      <div className="text-right">Selection</div>
      <EnumDropdown
        value={selectionBehavior}
        onChange={(value) => updatePageParams({ selectionBehavior: value })}
        options={getNumericEnumValues(SelectionBehavior)}
        getLabel={(value) => toSentenceCase(SelectionBehavior[value])}
      />
      {entType === EntityType.Language ? (
        <Button aria-label="Validate selected entities" onClick={onValidateClick} variant="outline">
          Validate selection ids
        </Button>
      ) : (
        <div />
      )}
      <Button aria-label="Clear all selected entities" onClick={onClearClick} variant="destructive">
        Clear selected
      </Button>
    </>
  );
};

export default SelectionOptions;
