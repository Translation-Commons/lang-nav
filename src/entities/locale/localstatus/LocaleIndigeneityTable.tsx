import React from 'react';

import HoverableEntityName from '@features/layers/hovercard/HoverableEntityName';
import { NameColumn } from '@features/table/CommonColumns';
import InteractiveEntityTable from '@features/table/InteractiveEntityTable';
import TableID from '@features/table/TableID';
import TableValueType from '@features/table/TableValueType';
import Field from '@features/transforms/fields/Field';

import { getOfficialLabel } from '@entities/locale/LocaleStrings';
import type { LocaleData } from '@entities/locale/LocaleTypes';
import { LangFormedHereFieldDescription } from '@entities/locale/localstatus/LocaleFormedHereDisplay';
import { HistoricPresenceFieldDescription } from '@entities/locale/localstatus/LocaleHistoricPresenceDisplay';

import CountOfPeople from '@shared/ui/CountOfPeople';
import ExternalLink from '@shared/ui/ExternalLink';

import { getLanguagesBiggestCountryLocale } from './LocaleIndigeneityPredictions';
import {
  HistoricPresencePredictionToggle,
  LocaleFormedHerePredictionToggle,
} from './LocaleIndigeneityPredictionToggle';

const LocaleIndigeneityTable: React.FC<{
  locales: LocaleData[];
  addToChangedLocales: (locale: LocaleData) => void;
}> = ({ locales, addToChangedLocales }) => {
  return (
    <InteractiveEntityTable
      tableID={TableID.LocaleIndigeneity}
      ents={locales}
      columns={[
        {
          key: 'ID',
          render: (locale) => <HoverableEntityName ent={locale} labelSource="code" />,
          field: Field.Code,
          columnGroup: 'Identity',
        },
        { ...NameColumn, isInitiallyVisible: false, columnGroup: 'Identity' },
        {
          key: 'Language',
          render: (locale) => <HoverableEntityName ent={locale.language} />,
          field: Field.LanguagePrimary,
          columnGroup: 'Identity',
        },
        {
          key: 'Territory',
          render: (locale) => <HoverableEntityName ent={locale.territory} />,
          field: Field.TerritoryPrimary,
          columnGroup: 'Identity',
        },
        {
          key: 'Population',
          render: (locale) => (
            <CountOfPeople
              count={
                Math.max(locale.pop.speaking.adjusted ?? 0, locale.pop.writing.adjusted ?? 0) ||
                undefined
              }
            />
          ),
          field: Field.Population,
          isInitiallyVisible: false,
        },
        {
          key: '% of Worldwide Population',
          render: (locale) =>
            ((locale.pop.speaking.adjusted ?? 0) * 100) /
            (locale.language?.pop.speaking.estimate || 1),
          valueType: TableValueType.Decimal,
          isInitiallyVisible: false,
          columnGroup: 'Population',
        },
        {
          key: 'Language Biggest Territory',
          render: (locale) => {
            const biggestLocale = getLanguagesBiggestCountryLocale(locale.language);
            return (
              <HoverableEntityName
                ent={biggestLocale}
                labelSource="territory"
                style={{
                  color:
                    biggestLocale?.territoryCode === locale.territoryCode
                      ? 'var(--color-muted-foreground)'
                      : undefined,
                }}
              />
            );
          },
          isInitiallyVisible: false,
          columnGroup: 'Population',
        },
        {
          key: 'Pop of Language Biggest Territory',
          render: (locale) => (
            <CountOfPeople
              count={getLanguagesBiggestCountryLocale(locale.language)?.pop.speaking.adjusted}
            />
          ),
          valueType: TableValueType.Population,
          isInitiallyVisible: false,
          columnGroup: 'Population',
        },
        {
          key: 'Official Status',
          render: (locale) =>
            locale.officialStatus ? getOfficialLabel(locale.officialStatus) : '',
          columnGroup: 'Status',
        },
        {
          key: 'Formation (Predicted)',
          description: <LangFormedHereFieldDescription />,
          render: (locale) => (
            <LocaleFormedHerePredictionToggle
              loc={locale}
              addToChangedLocales={addToChangedLocales}
            />
          ),
          field: Field.LanguageFormedHere,
          columnGroup: 'Status',
        },
        {
          key: 'Historic Presence (Predicted)',
          description: <HistoricPresenceFieldDescription />,
          render: (locale) => (
            <HistoricPresencePredictionToggle
              loc={locale}
              addToChangedLocales={addToChangedLocales}
            />
          ),
          field: Field.HistoricPresence,
          columnGroup: 'Status',
        },
        {
          key: 'Wikipedia for Language',
          render: (locale) => {
            const isoCode = locale.language?.ISO?.code;
            if (!isoCode) return '';
            return (
              <ExternalLink href={`https://en.wikipedia.org/wiki/ISO_639:${isoCode}`}>
                wikipedia
              </ExternalLink>
            );
          },
          exportValue: (locale) => {
            const isoCode = locale.language?.ISO?.code;
            return isoCode ? `https://en.wikipedia.org/wiki/ISO_639:${isoCode}` : '';
          },
          isInitiallyVisible: true,
        },
      ]}
    />
  );
};

export default LocaleIndigeneityTable;
