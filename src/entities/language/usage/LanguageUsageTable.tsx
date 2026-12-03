import React from 'react';

import HoverableEntityName from '@features/layers/hovercard/HoverableEntityName';
import HoverableEnumeration from '@features/layers/hovercard/HoverableEnumeration';
import { CodeColumn, NameColumn } from '@features/table/CommonColumns';
import InteractiveEntityTable from '@features/table/InteractiveEntityTable';
import TableID from '@features/table/TableID';
import TableValueType from '@features/table/TableValueType';
import { sortByPopulation } from '@features/transforms/sorting/sort';

import { OfficialStatus } from '@entities/locale/LocaleTypes';

import { uniqueBy } from '@shared/lib/setUtils';
import { Button } from '@shared/ui/button';

import { getLanguageUseLabel } from '@strings/LanguageUseStrings';

import { LanguageData } from '../LanguageTypes';

import { AllLanguageUses } from './LanguageUse';
import LanguageUseIcon from './LanguageUseIcon';

type Props = {
  langs: LanguageData[];
};

const LanguageUsageTable: React.FC<Props> = ({ langs }) => {
  return (
    <InteractiveEntityTable
      tableID={TableID.LanguageUsage}
      ents={langs}
      columns={[
        CodeColumn,
        NameColumn,
        {
          key: 'Official in',
          render: (lang: LanguageData) => (
            <HoverableEnumeration
              items={uniqueBy(
                lang.locales
                  .filter(
                    (l) =>
                      l.territoryCode &&
                      (l.officialStatus === OfficialStatus.Official ||
                        l.officialStatus === OfficialStatus.DeFactoOfficial),
                  )
                  .sort(sortByPopulation),
                (l) => l.territoryCode ?? '',
              ).map((l) => (
                <HoverableEntityName key={l.ID} ent={l} labelSource="territory" />
              ))}
            />
          ),
          columnGroup: 'Contributing Factors',
        },
        {
          key: 'Recognized or regionally official in',
          render: (lang: LanguageData) => (
            <HoverableEnumeration
              items={uniqueBy(
                lang.locales
                  .filter(
                    (l) =>
                      l.territoryCode &&
                      (l.officialStatus === OfficialStatus.Recognized ||
                        l.officialStatus === OfficialStatus.OfficialRegionally ||
                        l.officialStatus === OfficialStatus.RecognizedRegionally),
                  )
                  .sort(sortByPopulation),
                (l) => l.territoryCode ?? '',
              ).map((l) => (
                <HoverableEntityName key={l.ID} ent={l} labelSource="territory" />
              ))}
            />
          ),
          columnGroup: 'Contributing Factors',
        },
        {
          key: 'Books Published Annually',
          render: (lang: LanguageData) => lang.booksEst,
          valueType: TableValueType.Count,
          columnGroup: 'Contributing Factors',
        },
        {
          key: 'Primary use',
          render: (lang: LanguageData) => (
            <div className="flex">
              {AllLanguageUses.map((use) => (
                <Button
                  key={use}
                  variant={lang.primaryUse === use ? 'outline' : 'ghost'}
                  title={getLanguageUseLabel(use)}
                  size="icon"
                >
                  <LanguageUseIcon use={use} colored />
                </Button>
              ))}
            </div>
          ),
        },
      ]}
    />
  );
};

export default LanguageUsageTable;
