import { getFieldValueType } from '@features/table/getValueType';
import TableValueType from '@features/table/TableValueType';

import { LanguageScope } from '@entities/language/LanguageTypes';
import LanguageUse from '@entities/language/usage/LanguageUse';
import { vitalityScoreToRiskStatus } from '@entities/language/vitality/LanguageVitalityComputation';
import {
  getEndangermentLabel,
  getLanguageISOStatusLabel,
} from '@entities/language/vitality/VitalityStrings';
import { LanguageISOStatus } from '@entities/language/vitality/VitalityTypes';
import { LanguageModality } from '@entities/language/writing/LanguageModality';
import { TerritoryScope } from '@entities/territory/TerritoryTypes';
import { EntityData } from '@entities/types/EntityTypes';

import { getModalityLabel } from '@strings/LanguageModalityStrings';
import { getLanguageScopeLabel } from '@strings/LanguageScopeStrings';
import { getLanguageUseLabel } from '@strings/LanguageUseStrings';
import { getTerritoryScopeLabel } from '@strings/TerritoryScopeStrings';

import Field from './Field';
import getField from './getField';

/**
 * Converts numbers to reasonably formatted strings.
 *
 * Converts enum values to their corresponding labels.
 */
export function getFieldString(ent: EntityData, field: Field): string | undefined {
  const value = getField(ent, field);
  if (value == null) return value;
  switch (getFieldValueType(field)) {
    case TableValueType.Date:
      if (typeof value === 'string') return value;
      return value ? new Date(value).toLocaleDateString() : undefined;
    case TableValueType.Population:
    case TableValueType.Count:
      if (typeof value === 'string') return value;
      return value.toLocaleString();
    case TableValueType.Decimal:
      if (typeof value === 'string') return value;
      return value.toFixed(1);
    case TableValueType.Enum:
      return getFieldEnumLabel(value, field);
    case TableValueType.String:
      return value.toString();
  }
}

function getFieldEnumLabel(value: string | number | undefined, field: Field): string | undefined {
  switch (field) {
    case Field.ISOStatus:
      return getLanguageISOStatusLabel(value as LanguageISOStatus);
    case Field.Endangerment:
      return getEndangermentLabel(vitalityScoreToRiskStatus(value as number));
    case Field.LanguageScope:
      return getLanguageScopeLabel(value as LanguageScope);
    case Field.Modality:
      return getModalityLabel(value as LanguageModality);
    case Field.LanguageUse:
      if (typeof value === 'string') return value; // like for the Census version. The enum is numeric
      return getLanguageUseLabel(value as LanguageUse);
    case Field.TerritoryScope:
      return getTerritoryScopeLabel(value as TerritoryScope);
    case Field.WritingSystemScope:
    default:
      return value?.toString();
  }
}
