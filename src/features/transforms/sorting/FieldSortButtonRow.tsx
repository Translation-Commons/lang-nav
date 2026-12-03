import React from 'react';

import usePageParams from '@features/params/usePageParams';
import { getFieldValueType } from '@features/table/getValueType';
import TableValueType from '@features/table/TableValueType';

import enforceExhaustiveSwitch from '@shared/lib/enforceExhaustiveness';
import { Button } from '@shared/ui/button';

import Field from '../fields/Field';

import { SortBehavior } from './SortTypes';

type Props = {
  field: Field;
  showSecondarySort?: boolean;
};

const FieldSortButtonRow: React.FC<Props> = ({ field, showSecondarySort }) => {
  const { sortBy, secondarySortBy, sortBehavior, updatePageParams } = usePageParams();
  if (!field) return null;

  const valueType = getFieldValueType(field);

  return (
    <>
      <tr>
        <th>Sort</th>
        <td>
          {[SortBehavior.Normal, SortBehavior.Reverse].map((sb) => (
            <Button
              key={sb}
              variant={sortBy === field && sortBehavior === sb ? 'default' : 'secondary'}
              onClick={() => updatePageParams({ sortBy: field, sortBehavior: sb })}
              style={{ padding: '0.25em 0.5em', marginRight: '0.5em' }}
            >
              {getSortingText(valueType, sb)}
            </Button>
          ))}
        </td>
      </tr>
      {showSecondarySort && (
        <tr>
          <td className="text-center text-muted-foreground">or</td>
          <td>
            <Button
              variant={secondarySortBy === field ? 'default' : 'secondary'}
              onClick={() => updatePageParams({ secondarySortBy: field })}
            >
              use as tie-breaker ({getSortingText(valueType, sortBehavior)})
            </Button>
          </td>
        </tr>
      )}
    </>
  );
};

function getSortingText(valueType: TableValueType, sortBehavior: SortBehavior) {
  switch (valueType) {
    case TableValueType.Population:
    case TableValueType.Count:
    case TableValueType.Decimal:
    case TableValueType.Date:
    case TableValueType.Enum:
      return sortBehavior === SortBehavior.Normal ? 'high to low' : 'low to high';
    case TableValueType.String:
      return sortBehavior === SortBehavior.Normal ? 'A to Z' : 'Z to A';
    default:
      enforceExhaustiveSwitch(valueType);
  }
}

export default FieldSortButtonRow;
