import { ChevronDownIcon, XIcon } from 'lucide-react';
import { useMemo, useState } from 'react';

import { useDataContext } from '@features/data/context/useDataContext';
import HoverableEntityName from '@features/layers/hovercard/HoverableEntityName';
import usePageParams from '@features/params/usePageParams';
import EntityFieldDisplay from '@features/transforms/fields/EntityFieldDisplay';
import { isFieldApplicable } from '@features/transforms/fields/FieldApplicability';
import {
  FieldGroup,
  getFieldGroupLabel,
  getFieldsInGroup,
} from '@features/transforms/fields/FieldGroup';

import { EntityData, EntityType } from '@entities/types/EntityTypes';

import { getNumericEnumValues } from '@shared/lib/enumUtils';
import { cn } from '@shared/lib/utils';
import { Button } from '@shared/ui/button';
import ContextIcon from '@shared/ui/ContextIcon';

import { getFieldDescription, getFieldLabel } from '@strings/FieldLabelStrings';

const DEFAULT_GROUP_OPEN = [FieldGroup.Identity, FieldGroup.Status];

const CompareTable = () => {
  const { pinned, entType, updatePageParams } = usePageParams();
  const { getEntity } = useDataContext();

  const ents = useMemo(
    () => pinned.map((pin) => getEntity(pin)).filter((ent) => !!ent),
    [pinned, getEntity],
  );

  return (
    <table>
      <thead className="sticky z-10 bg-background bg-secondary">
        <tr>
          <th className="rounded-tl-lg p-1">Field</th>
          {ents.map((ent, idx) => (
            <th
              key={ent?.ID}
              className={cn('p-1', idx === ents.length - 1 && ents.length > 1 && 'rounded-tr-lg')}
            >
              <HoverableEntityName ent={ent} />
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  updatePageParams({ pinned: pinned.filter((pin) => pin !== ent?.ID) })
                }
              >
                <XIcon />
              </Button>
            </th>
          ))}
          {ents.length <= 1 && (
            <th className="p-1 rounded-tr-lg">
              {ents.length === 0 ? 'No entities selected' : 'No comparison selected'}
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {getNumericEnumValues(FieldGroup).map((group) => (
          <FieldGroupRows key={group} group={group} entType={entType} ents={ents} />
        ))}
      </tbody>
    </table>
  );
};

type FieldGroupRowsProps = {
  group: FieldGroup;
  entType: EntityType;
  ents: EntityData[];
};

function FieldGroupRows({ group, entType, ents }: FieldGroupRowsProps) {
  const fields = getFieldsInGroup(group).filter((field) =>
    isFieldApplicable(field, undefined, entType),
  );
  const [isOpen, setIsOpen] = useState(DEFAULT_GROUP_OPEN.includes(group));

  return (
    <>
      <tr className="border-t-4">
        <th className="font-bold text-left bg-accent" colSpan={Math.max(ents.length + 1, 3)}>
          <Button
            className="w-full justify-between"
            size="lg"
            variant="ghost"
            onClick={() => setIsOpen(!isOpen)}
          >
            {getFieldGroupLabel(group)}
            <ChevronDownIcon className={`transition-transform ${!isOpen ? 'rotate-90' : ''}`} />
          </Button>
        </th>
      </tr>
      {isOpen &&
        fields.map((field, idx) => (
          <tr key={field}>
            <th className={'font-normal text-left min-w-40'}>
              {getFieldLabel(field, entType)}
              <ContextIcon>{getFieldDescription(field, entType)}</ContextIcon>
            </th>
            {ents.map((ent) => (
              <td key={ent?.ID} className="p-1">
                <EntityFieldDisplay ent={ent} field={field} />
              </td>
            ))}
            {group === FieldGroup.Identity && idx === 0 && ents.length === 0 && (
              <td className="p-1" colSpan={fields.length}>
                Select entities from the selector above to compare
              </td>
            )}
          </tr>
        ))}
    </>
  );
}

export default CompareTable;
