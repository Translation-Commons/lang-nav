import {
  getRetirementReasonLabel,
  RetirementReason,
} from '@features/data/load/extra_entities/ISORetirements';
import Hoverable from '@features/layers/hovercard/Hoverable';
import HoverableEntityName from '@features/layers/hovercard/HoverableEntityName';
import HoverableEntityRef from '@features/layers/hovercard/HoverableEntityRef';
import HoverableEnumeration from '@features/layers/hovercard/HoverableEnumeration';
import TableColumn from '@features/table/TableColumn';
import TableValueType from '@features/table/TableValueType';
import Field from '@features/transforms/fields/Field';
import { getVariantsForEntity } from '@features/transforms/fields/getEntityConnection';
import { sortByPopulation } from '@features/transforms/sorting/sort';

import { getEntityLiteracy } from '@entities/lib/getEntityMiscFields';
import { getCountriesInEntity } from '@entities/lib/getEntityRelatedTerritories';
import EntityDepthDisplay from '@entities/ui/EntityDepthDisplay';

import CommaSeparated from '@shared/ui/CommaSeparated';
import Deemphasized from '@shared/ui/Deemphasized';

import LanguageModalityFullExplanation from '@strings/LanguageModalityFullExplanation';
import { getModalityLabel } from '@strings/LanguageModalityStrings';
import { getLanguageScopeLabel } from '@strings/LanguageScopeStrings';
import { getLanguageUseLabel } from '@strings/LanguageUseStrings';

import { LanguageDigitalSupportColumns } from './digitalsupport/LanguageDigitalSupportColumns';
import { LanguageCodeColumns } from './identity/LanguageCodeColumns';
import LanguageNameColumns from './identity/LanguageNameColumns';
import LanguageRetirementReason from './identity/LanguageRetirementReason';
import type { LanguageData } from './LanguageTypes';
import LanguagePopulationColumns from './population/LanguagePopulationColumns';
import {
  getLanguageRootLanguageFamily,
  getLanguageRootMacrolanguage,
} from './relations/LanguageFamilyUtils';
import LanguageVitalityColumns from './vitality/LanguageVitalityColumns';
import { LanguageModality } from './writing/LanguageModality';
import LanguageWritingSystems from './writing/LanguageWritingSystems';

export const LanguageColumnPresets: Record<string, string[]> = {
  'Language Codes': [
    'ID',
    'Canonical ID',
    'ISO 639-1',
    'ISO 639-3/5',
    'BCP Code',
    'CLDR Code',
    'Glottocode',
    'Name',
  ],
  Names: ['ID', 'Name', 'Endonym', 'ISO Name', 'CLDR Name', 'Glottolog Name', 'Other Names'],
  'Digital Support': [
    'ID',
    'Name',
    'Overall Digital Support',
    'Keyboards',
    'Machine Translation',
    'I18n Frameworks',
    'Interface Support',
    'Documentation',
  ],
};

function getLanguageColumns(): TableColumn<LanguageData>[] {
  return [
    ...LanguageCodeColumns,
    ...LanguageNameColumns,
    {
      key: 'Scope',
      render: (lang) => getLanguageScopeLabel(lang.scope),
      isInitiallyVisible: false,
      field: Field.LanguageScope,
      columnGroup: 'Context',
    },
    {
      key: 'ISO Retirement',
      render: (lang) => {
        let retirementReason = lang.ISO.retirementReason ?? undefined;
        if (!retirementReason && lang.ISO.code == null) {
          retirementReason = RetirementReason.NeverISO;
        }
        return retirementReason ? (
          <Hoverable hoverContent={<LanguageRetirementReason lang={lang} />}>
            {getRetirementReasonLabel(retirementReason)}
          </Hoverable>
        ) : (
          <Deemphasized>n/a</Deemphasized>
        );
      },
      isInitiallyVisible: false,
      columnGroup: 'Context',
    },
    {
      key: 'Medium of Use',
      description: <LanguageModalityFullExplanation />,
      render: (lang) => getModalityLabel(lang.modality) ?? <Deemphasized>—</Deemphasized>,
      exportValue: (lang) => getModalityLabel(lang.modality), // Avoid exporting escaped html like &amp;
      isInitiallyVisible: false,
      columnGroup: 'Context',
      field: Field.Modality,
    },
    {
      key: 'Primary Modern Use',
      render: (lang) =>
        lang.primaryUse ? getLanguageUseLabel(lang.primaryUse) : <Deemphasized>—</Deemphasized>,
      exportValue: (lang) => (lang.primaryUse ? getLanguageUseLabel(lang.primaryUse) : ''),
      isInitiallyVisible: false,
      columnGroup: 'Context',
      field: Field.LanguageUse,
    },
    ...LanguagePopulationColumns,
    ...LanguageVitalityColumns,
    ...LanguageDigitalSupportColumns,
    {
      key: 'Parent Language',
      render: (lang) => lang.parentLanguage && <HoverableEntityName ent={lang.parentLanguage} />,
      isInitiallyVisible: false,
      columnGroup: 'Relations',
    },
    {
      key: 'Standard Register',
      render: (lang) => <HoverableEntityRef entRef={lang.standardLanguage} />,
      isInitiallyVisible: false,
      columnGroup: 'Relations',
    },
    {
      key: 'Macrolanguage',
      render: (lang) => <HoverableEntityName ent={getLanguageRootMacrolanguage(lang)} />,
      isInitiallyVisible: false,
      columnGroup: 'Relations',
    },
    {
      key: 'Language Family',
      render: (lang) => <HoverableEntityName ent={getLanguageRootLanguageFamily(lang)} />,
      isInitiallyVisible: false,
      field: Field.LanguageFamily,
      columnGroup: 'Relations',
    },
    {
      key: 'Dialects',
      render: (lang) => (
        <HoverableEnumeration
          items={lang.childLanguages
            .slice()
            .sort(sortByPopulation)
            .map((lang) => lang.nameDisplay)}
        />
      ),
      valueType: TableValueType.Count,
      isInitiallyVisible: false,
      field: Field.CountOfLanguages,
      columnGroup: 'Relations',
    },
    {
      key: 'Depth',
      description: 'How deep in a language family tree this language is.',
      render: (lang) => <EntityDepthDisplay ent={lang} />,
      exportValue: (lang) => lang.depth ?? '', // Export as blank instead of "—"
      isInitiallyVisible: false,
      valueType: TableValueType.Count,
      field: Field.Depth,
      columnGroup: 'Relations',
    },
    {
      key: 'Variants',
      description:
        'Variations of the language (dialects or spelling conventions) that have been registered with the IANA and given codes.',
      render: (lang) => (
        <CommaSeparated limit={1} limitText="short">
          {getVariantsForEntity(lang)?.map((variant) => (
            <HoverableEntityName ent={variant} key={variant.ID} />
          ))}
        </CommaSeparated>
      ),
      field: Field.Variant,
      columnGroup: 'Relations',
      isInitiallyVisible: false,
    },
    {
      key: 'Countries',
      render: (lang) => (
        <CommaSeparated limit={1} limitText="short">
          {getCountriesInEntity(lang)?.map((territory) => (
            <HoverableEntityName ent={territory} key={territory.ID} />
          ))}
        </CommaSeparated>
      ),
      field: Field.TerritoryList,
      columnGroup: 'Location',
    },
    {
      key: 'Country Count',
      render: (lang) => (
        <HoverableEnumeration
          items={getCountriesInEntity(lang)?.map((territory) => territory.nameDisplay)}
        />
      ),
      isInitiallyVisible: false,
      valueType: TableValueType.Count,
      field: Field.CountOfCountries,
      columnGroup: 'Location',
    },
    {
      key: 'Latitude',
      render: (lang) => lang.latitude?.toFixed(2),
      isInitiallyVisible: false,
      field: Field.Latitude,
      valueType: TableValueType.Decimal,
      columnGroup: 'Location',
    },
    {
      key: 'Longitude',
      render: (lang) => lang.longitude?.toFixed(2),
      isInitiallyVisible: false,
      field: Field.Longitude,
      valueType: TableValueType.Decimal,
      columnGroup: 'Location',
    },
    {
      key: 'Writing Systems',
      description: (
        <>
          The writing systems used to write this language. The possible values come from ISO 15924,
          which include some combined systems like <code>Hani</code> including all Chinese
          Characters, including Simplified <code>Hans</code> or Traditional <code>Hant</code>.
        </>
      ),
      render: (lang) => <LanguageWritingSystems lang={lang} />,
      isInitiallyVisible: (params) =>
        params.modalityFilter.some(
          (m) => m === LanguageModality.Written || m === LanguageModality.MostlyWritten,
        ),
      field: Field.WritingSystem,
      columnGroup: 'Writing',
    },
    {
      key: 'Literacy',
      render: (lang) => getEntityLiteracy(lang),
      isInitiallyVisible: false,
      field: Field.Literacy,
      valueType: TableValueType.Decimal,
      columnGroup: 'Writing',
    },
  ];
}

export default getLanguageColumns;
