import React, { useCallback } from 'react';

import { CodeColumn, NameColumn } from '@features/table/CommonColumns';
import InteractiveEntityTable from '@features/table/InteractiveEntityTable';
import TableID from '@features/table/TableID';
import Field from '@features/transforms/fields/Field';

import { getLanguageUseLabel } from '@strings/LanguageUseStrings';

import { LanguageData } from '../LanguageTypes';
import LanguageModalityIcon from '../writing/LanguageModalityIcon';

import getPredictedLanguageUsage from './getPredictedLanguageUsage';
import LanguageUsageBooksColumns from './LanguageUsageBooksColumns';
import LanguageUsageOfficialColumns from './LanguageUsageOfficialColumns';
import LanguageUse, { AllLanguageUses } from './LanguageUse';
import LanguageUseButton from './LanguageUseButton';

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
        ...LanguageUsageOfficialColumns,
        ...LanguageUsageBooksColumns,
        {
          key: 'Medium',
          render: (lang: LanguageData) => <LanguageModalityIcon modality={lang.modality} />,
          columnGroup: 'Usage',
          field: Field.Modality,
        },
        {
          key: 'Primary use (predicted)',
          description: 'Predicted primary use of the language based on various factors.',
          render: (lang: LanguageData) => {
            const primaryUse = getPredictedLanguageUsage(lang);
            return (
              <LanguageUseButton
                use={primaryUse}
                onToggle={() => onTogglePrimaryUse(lang, primaryUse)}
                variant={(changes[lang.ID] ?? lang.primaryUse) === primaryUse ? 'outline' : 'ghost'}
                colored={(changes[lang.ID] ?? lang.primaryUse) === primaryUse}
              />
            );
          },
          exportValue: (lang: LanguageData) => getLanguageUseLabel(getPredictedLanguageUsage(lang)),
          columnGroup: 'Usage',
          field: Field.LanguageUse,
        },
        {
          key: 'Primary use',
          render: (lang: LanguageData) => (
            <LanguageUseButton
              use={lang.primaryUse ?? LanguageUse.Undetermined}
              onToggle={() => {}}
              variant="ghost"
              colored
            />
          ),
          columnGroup: 'Usage',
          field: Field.LanguageUse,
          isInitiallyVisible: false,
        },
        {
          key: 'Primary use buttons',
          render: (lang: LanguageData) => (
            <div className="flex text-muted-foreground">
              {AllLanguageUses.filter((use) => use !== LanguageUse.Undetermined).map((use) => (
                <LanguageUseButton
                  key={use}
                  use={use}
                  onToggle={() => onTogglePrimaryUse(lang, use)}
                  variant={(changes[lang.ID] ?? lang.primaryUse) === use ? 'outline' : 'ghost'}
                  colored={(changes[lang.ID] ?? lang.primaryUse) === use}
                />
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
