import React from 'react';

import HoverableEntityName from '@features/layers/hovercard/HoverableEntityName';
import PinButton from '@features/pagination/PinButton';
import usePageParams from '@features/params/usePageParams';
import { getPopulationFocusForField } from '@features/transforms/fields/getFieldForPopulationFocus';

import { LanguageData } from '@entities/language/LanguageTypes';
import { LanguagePopulationEstimate } from '@entities/language/population/LanguagePopulationEstimate';
import LanguageUse from '@entities/language/usage/LanguageUse';
import LanguageUseButton from '@entities/language/usage/LanguageUseButton';
import { getEntityLiteracy } from '@entities/lib/getEntityMiscFields';
import DigitalSupportCellIcon from '@entities/tech/digitalSupport/DigitalSupportCellIcon';
import {
  CellDesign,
  useDigitalSupportContext,
} from '@entities/tech/digitalSupport/DigitalSupportContext';
import DigitalSupportHoverableCell from '@entities/tech/digitalSupport/DigitalSupportHoverableCell';
import {
  DigitalSupportCategory,
  DigitalSupportFactor,
} from '@entities/tech/digitalSupport/DigitalSupportTypes';

import { cn } from '@shared/lib/utils';
import { Skeleton } from '@shared/ui/skeleton';

type Props = {
  ents: LanguageData[];
  isPending: boolean;
};

const DigitalSupportTableBody: React.FC<Props> = ({ ents, isPending }) => {
  const { limit, sortBy } = usePageParams();
  const { visibleColumns, visible, cellDesign } = useDigitalSupportContext();
  const populationFocus = getPopulationFocusForField(sortBy);

  return (
    <tbody>
      {ents.map((ent) => (
        <tr key={ent.ID} className="odd:bg-table-row even:bg-background">
          <td className="p-1 sticky left-0 w-16 bg-inherit z-5 text-muted-foreground font-mono text-xs">
            {ent.codeDisplay}
          </td>
          <td className="pr-1">
            <div className="w-32 truncate overflow-hidden">
              <HoverableEntityName ent={ent} />
            </div>
          </td>
          <td className="text-center">
            <div
              className={cn(
                'transition-all truncate mx-auto',
                visible.pin ? 'max-w-20 mr-1 w-full' : 'max-w-0 mr-0',
              )}
            >
              <PinButton ent={ent} />
            </div>
          </td>
          <td className="text-right">
            <div
              className={cn(
                'transition-all truncate',
                visible.pop ? 'max-w-20 mr-1' : 'max-w-0 mr-0',
              )}
            >
              <LanguagePopulationEstimate lang={ent} focus={populationFocus} compact />
            </div>
          </td>
          <td className="text-center">
            <div
              className={cn(
                'transition-all truncate mx-auto',
                visible.literacy ? 'max-w-20 mr-1 w-full' : 'max-w-0 mr-0',
              )}
            >
              <DigitalSupportCellIcon score={getEntityLiteracy(ent) ?? 0} />
            </div>
          </td>
          <td className="text-center">
            <div
              className={cn(
                'transition-all truncate mx-auto',
                visible.use ? 'max-w-20 mr-1 w-full' : 'max-w-0 mr-0',
              )}
            >
              <LanguageUseButton use={ent.primaryUse ?? LanguageUse.Undetermined} colored />
            </div>
          </td>
          {visibleColumns.map((column, index) => (
            <td key={index}>
              <div
                className={cn(
                  'truncate transition-[width] duration-1000 mx-auto',
                  getColumnWidth(
                    cellDesign,
                    visible.numbers,
                    column.showData,
                    column.cat,
                    column.factor,
                  ),
                )}
              >
                <DigitalSupportHoverableCell ent={ent} {...column} />
              </div>
            </td>
          ))}
        </tr>
      ))}
      {ents.length === 0 &&
        Array.from({ length: limit }).map((_, index) => (
          <tr key={`loading-${index}`} className="odd:bg-table-row even:bg-background">
            <td colSpan={6}>{index === 0 && (isPending ? 'Loading...' : 'No entities found')}</td>
            <td colSpan={visibleColumns.length} className="py-1">
              <Skeleton className="h-4 w-full" />
            </td>
          </tr>
        ))}
    </tbody>
  );
};

export function getColumnWidth(
  cellDesign: CellDesign,
  showNumbers: boolean,
  showContents?: boolean,
  category?: DigitalSupportCategory,
  factor?: DigitalSupportFactor,
): string {
  if (!showContents) return 'w-0';
  if (cellDesign === CellDesign.Pie) {
    return showNumbers ? 'w-8' : 'w-6';
  } // Always round
  if (showNumbers) return 'w-12'; // Give enough space for them
  if (category == null) return 'w-32'; // Tier cell
  if (factor == null) return 'w-12'; // Category cell
  return 'w-6';
}

export default DigitalSupportTableBody;
