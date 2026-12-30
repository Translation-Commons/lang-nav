import { useMemo } from 'react';

import { EntityData } from '@entities/types/EntityTypes';

import Field from '../fields/Field';
import { getFilterFields } from '../fields/FieldApplicability';

import useFilters from './useFilters';

/**
 * Test all filters except selection (since that should be handled separately)
 */
const useAllFilters = () => {
  const filters = useFilters();
  const filterFields = useMemo(() => getFilterFields(), []);

  const filterFunction = useMemo(
    () => (ent: EntityData) =>
      filterFields.every((field) => field === Field.Selected || filters[field](ent)),
    [filters, filterFields],
  );
  return filterFunction;
};

export default useAllFilters;
