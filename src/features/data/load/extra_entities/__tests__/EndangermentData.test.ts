import { expect, it } from 'vitest';

import { getBaseLanguageData } from '@entities/language/LanguageTypes';
import { RiskStatus } from '@entities/language/vitality/VitalityTypes';

import { addEndangermentData } from '../EndangermentData';

it('keeps the most endangered status when a language is listed twice', async () => {
  const lang = getBaseLanguageData('abc', 'Abc');
  const lines = ['A\tvulnerable\tabc', 'B\textinct\tabc', 'C\tsafe\tabc'];
  await addEndangermentData(lines, () => lang, 'UNESCO');
  expect(lang.UNESCO.endangerment).toBe(RiskStatus.Extinct);
});
