import React from 'react';

import { SelectionBehavior } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';

import { getNumericEnumValues } from '@shared/lib/enumUtils';
import { toSentenceCase } from '@shared/lib/stringUtils';
import EnumDropdown from '@shared/ui/EnumDropdown';

const SelectionBehaviorSelector: React.FC = () => {
  const { updatePageParams, selectionBehavior } = usePageParams();

  return (
    <EnumDropdown
      value={selectionBehavior}
      onChange={(value) => updatePageParams({ selectionBehavior: value })}
      options={getNumericEnumValues(SelectionBehavior)}
      getLabel={(value) => toSentenceCase(SelectionBehavior[value])}
    />
  );
};

export default SelectionBehaviorSelector;
