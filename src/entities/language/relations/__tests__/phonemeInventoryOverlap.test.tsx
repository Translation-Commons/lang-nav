import cldr from 'cldr-core/supplemental/languageMatching.json';
import type { PropsWithChildren } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { addAliasesToLanguageDictionary } from '@features/data/connect/connectLanguages';
import { DataContext } from '@features/data/context/useDataContext';
import { addPhonemeInventoryComparisons } from '@features/data/load/supplemental/loadPhonemeInventoryOverlap';

import { getBaseLanguageData, type LanguageData } from '../../LanguageTypes';
import LanguageDetailsRelatedLanguages from '../LanguageDetailsRelatedLanguages';

vi.mock('@widgets/details/ui/DetailsSection', () => ({
  default: ({ children }: PropsWithChildren) => <section>{children}</section>,
}));
vi.mock('@widgets/cardlists/MiniCardList', () => ({
  default: ({ ents }: { ents: LanguageData[] }) => (
    <ul>
      {ents.map((e) => (
        <li key={e.ID}>{e.ID}</li>
      ))}
    </ul>
  ),
}));

// All PHOIBLE rows in this suite are synthetic; no workbook observations are used.
const header = '#name\tSynthetic test fixture\r\nGlottocode A\tGlottocode B\tJaccard\r\n';
function fixture() {
  const eng = getBaseLanguageData('eng', 'English');
  eng.ISO.code6391 = 'en';
  eng.Glottolog.code = 'stan1293';
  const ceb = getBaseLanguageData('ceb', 'Cebuano');
  const fil = getBaseLanguageData('fil', 'Filipino');
  const dictionary = addAliasesToLanguageDictionary({ eng, ceb, fil });
  return { eng, ceb, fil, lookup: (id: string) => dictionary[id] };
}
describe('PHOIBLE inventory comparisons', () => {
  it('indexes one original measurement from either endpoint across aliases and retries', () => {
    const { eng, ceb, lookup } = fixture();
    const result = addPhonemeInventoryComparisons(
      header + 'stan1293\tceb\t0.1234567\nceb\ten\t0.1234567',
      lookup,
    );
    expect(result).toMatchObject({ added: 1, duplicates: 1 });
    const edge = eng.phonemeInventoryComparisons?.get('ceb');
    expect(edge?.jaccard).toBe(0.1234567);
    expect(ceb.phonemeInventoryComparisons?.get('eng')).toBe(edge);
    expect(addPhonemeInventoryComparisons(header + 'eng\tceb\t0.1234567', lookup).duplicates).toBe(
      1,
    );
  });
  it('distinguishes zero from missing, invalid, conflicting, unresolved and self rows', () => {
    const { lookup } = fixture();
    const rows = [
      'eng\tceb\t0',
      'eng\tceb\t',
      'eng\tceb\tNaN',
      'eng\tceb\t1.2',
      'eng\tceb\t0.4',
      'x\tceb\t1',
      'eng\tx\t1',
      'en\tstan1293\t0',
    ];
    expect(addPhonemeInventoryComparisons(header + rows.join('\n'), lookup)).toEqual({
      parsed: 8,
      added: 1,
      missing: 1,
      invalid: 2,
      unresolvedA: 1,
      unresolvedB: 1,
      self: 1,
      duplicates: 0,
      conflicts: 1,
    });
    expect(lookup('eng').phonemeInventoryComparisons?.get('ceb')?.jaccard).toBe(0);
    expect(() => addPhonemeInventoryComparisons('<html>', lookup)).toThrow(/header/);
  });
  it('renders separate evidence groups without inventing a CLDR reverse fallback', () => {
    const { ceb, fil, lookup } = fixture();
    const match = cldr.supplemental.languageMatching['written-new'].languageMatch.find(
      (row) => row._desired === 'ceb' && row._supported === 'fil',
    )!;
    ceb.CLDR.languageMatch = [
      { desired: match._desired, supported: match._supported, distance: Number(match._distance) },
    ];
    const view = (lang: LanguageData) =>
      renderToStaticMarkup(
        <DataContext.Consumer>
          {(context) =>
            context && (
              <DataContext.Provider value={{ ...context, getCLDRLanguage: lookup }}>
                <LanguageDetailsRelatedLanguages lang={lang} />
              </DataContext.Provider>
            )
          }
        </DataContext.Consumer>,
      );
    expect(view(fil)).toBe('');
    expect(view(ceb)).toContain('<li>fil</li>');
    expect(view(ceb)).not.toContain('PHOIBLE');
    addPhonemeInventoryComparisons(header + 'ceb\tfil\t0.1234567', lookup);
    expect(view(ceb)).toContain('Phoneme inventories compared (PHOIBLE)');
    expect(view(ceb).match(/<li>fil<\/li>/g)).toHaveLength(2);
    expect(view(fil)).toContain('<li>ceb</li>');
    expect(view(fil)).not.toContain('fallback');
    expect(view(fil)).not.toContain('0.1234567');
  });
});
