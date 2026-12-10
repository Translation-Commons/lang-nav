import HoverableEntityName from '@features/layers/hovercard/HoverableEntityName';
import { CodeColumn, getFieldColumn, NameColumn } from '@features/table/CommonColumns';
import TableColumn from '@features/table/TableColumn';
import Field from '@features/transforms/fields/Field';

import { KeyboardData } from '@entities/keyboard/KeyboardTypes';
import { EntityType } from '@entities/types/EntityTypes';

import CommaSeparated from '@shared/ui/CommaSeparated';

import { getFieldLabel } from '@strings/FieldLabelStrings';

function getKeyboardColumns(): TableColumn<KeyboardData>[] {
  return [
    { ...CodeColumn, isInitiallyVisible: false },
    NameColumn,
    {
      ...getFieldColumn(Field.Population),
      label: getFieldLabel(Field.Population, EntityType.Keyboard),
    },
    {
      key: 'Input Technology',
      render: (ent) => <HoverableEntityName ent={ent.inputTech} />,
      field: Field.Platform,
      columnGroup: 'Related Objects',
    },
    {
      key: 'Language(s)',
      render: (ent) => (
        <CommaSeparated>
          {(ent.languages ?? []).map((lang) => (
            <HoverableEntityName key={lang.ID} ent={lang} />
          ))}
        </CommaSeparated>
      ),
      field: Field.LanguageList,
      columnGroup: 'Related Objects',
    },
    {
      key: 'Input Script',
      render: (ent) => (
        <HoverableEntityName
          ent={ent.inputWritingSystem}
          style={
            ent.inputScriptCode === ent.outputScriptCode
              ? { color: 'var(--color-foreground)' }
              : undefined
          }
        />
      ),
      field: Field.WritingSystem,
      columnGroup: 'Related Objects',
    },
    {
      key: 'Output Script',
      render: (ent) => (
        <HoverableEntityName
          ent={ent.outputWritingSystem}
          style={
            ent.inputScriptCode === ent.outputScriptCode
              ? { color: 'var(--color-foreground)' }
              : undefined
          }
        />
      ),
      field: Field.OutputScript,
      columnGroup: 'Related Objects',
    },
    {
      key: 'Territory',
      render: (ent) => <HoverableEntityName ent={ent.territory} />,
      field: Field.TerritoryPrimary,
      columnGroup: 'Related Objects',
      isInitiallyVisible: false,
    },
    {
      key: 'Variant',
      render: (ent) => ent.variantCode,
      field: Field.Variant,
      columnGroup: 'Related Objects',
      isInitiallyVisible: false,
    },
  ];
}

export default getKeyboardColumns;
