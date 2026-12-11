import { describe, expect, it } from 'vitest';

import { getBaseLanguageData } from '../../LanguageTypes';
import { getRelatedLanguages } from '../getRelatedLanguages';

describe('getRelatedLanguages', () => {
  it('resolves outgoing CLDR matches and removes duplicate cards', () => {
    const current = getBaseLanguageData('spa', 'Spanish');
    const english = getBaseLanguageData('eng', 'English');
    const portuguese = getBaseLanguageData('por', 'Portuguese');
    current.CLDR.languageMatch = [
      { desired: 'es', supported: 'en', distance: 80 },
      { desired: 'es', supported: 'en', distance: 90 },
      { desired: 'es', supported: 'pt', distance: 90 },
    ];

    expect(getRelatedLanguages(current, (id) => ({ en: english, pt: portuguese })[id])).toEqual([
      english,
      portuguese,
    ]);
  });

  it('does not infer reverse, self, or unresolved relationships', () => {
    const current = getBaseLanguageData('spa', 'Spanish');
    const english = getBaseLanguageData('eng', 'English');
    current.CLDR.languageMatch = [
      { desired: 'es', supported: 'spa', distance: 0 },
      { desired: 'en', supported: 'es', distance: 80 },
      { desired: 'es', supported: 'missing', distance: 100 },
    ];

    expect(getRelatedLanguages(current, (id) => (id === 'en' ? english : undefined))).toEqual([]);
  });

  it('returns no languages when matching data is absent', () => {
    const current = getBaseLanguageData('spa', 'Spanish');
    expect(getRelatedLanguages(current, () => undefined)).toEqual([]);
  });
});
