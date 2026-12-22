import { describe, expect, it } from 'vitest';

import { getNumericEnumValues } from '@shared/lib/enumUtils';

import { getModalityFromLabel, getModalityLabel } from '@strings/LanguageModalityStrings';

import { LanguageModality } from '../LanguageModality';

describe('Enum <-> Label conversions', () => {
  it('Enum <-> Label conversions are stable', () => {
    getNumericEnumValues(LanguageModality).forEach((enumValue) => {
      const label = getModalityLabel(enumValue);
      expect(label).toBeDefined();
      const convertedBack = getModalityFromLabel(label!);
      expect(convertedBack).toBe(enumValue);
    });
  });
});
