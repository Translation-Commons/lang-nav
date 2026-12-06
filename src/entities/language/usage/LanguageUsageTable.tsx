import React, { useCallback } from 'react';

import HoverableEntityName from '@features/layers/hovercard/HoverableEntityName';
import HoverableEnumeration from '@features/layers/hovercard/HoverableEnumeration';
import { CodeColumn, NameColumn } from '@features/table/CommonColumns';
import InteractiveEntityTable from '@features/table/InteractiveEntityTable';
import TableID from '@features/table/TableID';
import TableValueType from '@features/table/TableValueType';
import Field from '@features/transforms/fields/Field';
import { sortByPopulation } from '@features/transforms/sorting/sort';

import { OfficialStatus } from '@entities/locale/LocaleTypes';

import { uniqueBy } from '@shared/lib/setUtils';
import { Button } from '@shared/ui/button';

import { getLanguageUseLabel } from '@strings/LanguageUseStrings';

import { LanguageData } from '../LanguageTypes';
import LanguageModalityIcon from '../writing/LanguageModalityIcon';

import LanguageUse, { AllLanguageUses } from './LanguageUse';
import LanguageUseIcon from './LanguageUseIcon';

type Props = {
  langs: LanguageData[];
};

const LanguageUsageTable: React.FC<Props> = ({ langs }) => {
  const [changes, setChanges] = React.useState<Record<string, LanguageUse | undefined>>({});
  const onTogglePrimaryUse = useCallback((lang: LanguageData, use: LanguageUse) => {
    lang.primaryUse = lang.primaryUse === use ? undefined : use;
    // lang.primaryUse = changes[langID] === use ? undefined : use;
    setChanges((prev) => ({
      ...prev,
      [lang.ID]: prev[lang.ID] === use ? undefined : use,
    }));
  }, []);

  return (
    <InteractiveEntityTable
      tableID={TableID.LanguageUsage}
      ents={langs}
      columns={[
        CodeColumn,
        NameColumn,
        {
          key: 'Speakers',
          render: (lang: LanguageData) => lang.pop.speaking.estimate,
          field: Field.PopulationSpeaking,
          columnGroup: 'Demographics',
        },
        {
          key: 'Writers',
          render: (lang: LanguageData) => lang.pop.writing.estimate,
          field: Field.PopulationWriting,
          columnGroup: 'Demographics',
        },
        {
          key: 'Official',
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
          key: 'Regionally Official',
          label: (
            <>
              Regionally
              <br />
              Official
            </>
          ),
          render: (lang: LanguageData) => (
            <HoverableEnumeration
              items={uniqueBy(
                lang.locales
                  .filter(
                    (l) =>
                      l.territoryCode && l.officialStatus === OfficialStatus.OfficialRegionally,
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
          key: 'Recognized',
          description:
            'Languages that are officially recognized either nationally or regionally. Hover over to see the countries.',
          render: (lang: LanguageData) => (
            <HoverableEnumeration
              items={uniqueBy(
                lang.locales
                  .filter(
                    (l) =>
                      l.territoryCode &&
                      (l.officialStatus === OfficialStatus.Recognized ||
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
          field: Field.BooksPublished,
        },
        {
          key: 'Medium',
          render: (lang: LanguageData) => <LanguageModalityIcon modality={lang.modality} />,
          columnGroup: 'Usage',
          field: Field.Modality,
        },
        {
          key: 'Primary use',
          render: (lang: LanguageData) => (
            <div className="flex text-muted-foreground">
              {AllLanguageUses.filter((use) => use !== LanguageUse.Undetermined).map((use) => (
                <Button
                  key={use}
                  variant={(changes[lang.ID] ?? lang.primaryUse) === use ? 'outline' : 'ghost'}
                  title={getLanguageUseLabel(use)}
                  onClick={() => onTogglePrimaryUse(lang, use)}
                  size="icon"
                >
                  <LanguageUseIcon
                    use={use}
                    colored={(changes[lang.ID] ?? lang.primaryUse) === use}
                  />
                </Button>
              ))}
            </div>
          ),
          exportValue: (lang: LanguageData) =>
            lang.primaryUse && getLanguageUseLabel(lang.primaryUse),
          columnGroup: 'Usage',
          field: Field.LanguageUse,
        },
      ]}
    />
  );
};

export default LanguageUsageTable;
