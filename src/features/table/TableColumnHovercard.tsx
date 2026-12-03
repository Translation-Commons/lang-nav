import { isFieldApplicable } from '@features/transforms/fields/FieldApplicability';
import FilterSelector from '@features/transforms/filtering/selectors/FilterSelector';
import FieldSortButtonRow from '@features/transforms/sorting/FieldSortButtonRow';
import TransformEnum from '@features/transforms/TransformEnum';

import { EntityData } from '@entities/types/EntityTypes';

import TableColumn from './TableColumn';

type Props<T extends EntityData> = {
  column: TableColumn<T>;
};

function TableColumnHovercard<T extends EntityData>({ column }: Props<T>) {
  const isSortable = column.field && isFieldApplicable(column.field, TransformEnum.Sort);
  const isFilterable = column.field && isFieldApplicable(column.field, TransformEnum.Filter);

  return (
    <div className="flex flex-col gap-2">
      <strong>{column.label ?? column.key}</strong>
      {column.description && <div>{column.description}</div>}
      <table>
        <tbody>
          {isSortable && <FieldSortButtonRow field={column.field} showSecondarySort={true} />}
          {isFilterable && (
            <tr>
              <th>Filter</th>
              <td>
                <FilterSelector field={column.field!} />
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default TableColumnHovercard;
