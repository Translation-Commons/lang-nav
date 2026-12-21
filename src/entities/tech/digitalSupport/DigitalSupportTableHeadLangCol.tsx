import React from 'react';

import TableColumnHovercard from '@features/table/TableColumnHovercard';
import Field from '@features/transforms/fields/Field';

import { EntityType } from '@entities/types/EntityTypes';

import { cn } from '@shared/lib/utils';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@shared/ui/hover-card';

import { getFieldDescription } from '@strings/FieldLabelStrings';

type Props = {
  field: Field;
  label: string;
  visible: boolean;
};

const DigitalSupportTableHeadLangCol: React.FC<Props> = ({ field, label, visible }) => {
  return (
    <HoverCard>
      <HoverCardTrigger
        data-testid="hoverable"
        delay={100}
        closeDelay={10}
        render={
          <th
            className={cn(
              'bg-background hover:bg-accent',
              field === Field.Code && 'sticky left-0 z-15',
            )}
          >
            <div
              className={cn('transition-all truncate', visible ? 'max-w-20 mx-1' : 'max-w-0 mx-0')}
            >
              {label}
            </div>
          </th>
        }
      />
      <HoverCardContent className="max-w-[20rem] w-fit">
        <TableColumnHovercard
          column={{
            key: field,
            label,
            description: getFieldDescription(field, EntityType.Language),
            field,
            render: () => <></>, // Not necessary
          }}
        />
      </HoverCardContent>
    </HoverCard>
  );
};

export default DigitalSupportTableHeadLangCol;
