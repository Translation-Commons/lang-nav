import { describe, expect, it, vi } from 'vitest';

import { getBaseLanguageData } from '@entities/language/LanguageTypes';

import { addASJPLexicalDistances } from '../loadASJPLexicalDistance';

const header = '#name\tSynthetic fixture\nISO 639-3 A\tISO 639-3 B\tPMI Lexical Distance\n';

describe('ASJP lexical distance import', () => {
  it('preserves zero and indexes one observation at both endpoints', () => {
    const kat = getBaseLanguageData('kat', 'Georgian');
    const sva = getBaseLanguageData('sva', 'Svan');
    const dictionary = new Map([
      ['kat', kat],
      ['sva', sva],
    ]);
    const counts = addASJPLexicalDistances(
      header + 'kat\tsva\t0\nsva\tkat\t0\nkat\tsva\t0.2',
      (id) => dictionary.get(id),
    );
    expect(counts).toMatchObject({ parsed: 3, added: 1, duplicates: 1, conflicts: 1 });
    const observation = kat.asjpLexicalDistances?.get('sva');
    expect(observation?.distance).toBe(0);
    expect(sva.asjpLexicalDistances?.get('kat')).toBe(observation);
  });

  it('reports both missing endpoints as one unresolved row', () => {
    const kat = getBaseLanguageData('kat', 'Georgian');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      const counts = addASJPLexicalDistances(
        header + 'zzz\tzzy\t1\nkat\tsva\t\nkat\tsva\t-1\nkat\tsva\t1.2\nkat\tkat\t0',
        (id) => (id === 'kat' ? kat : undefined),
      );
      expect(counts).toMatchObject({
        parsed: 5,
        added: 0,
        unresolved: 1,
        unresolvedA: 1,
        unresolvedB: 1,
        missing: 1,
        invalid: 2,
        self: 1,
      });
      expect(warn).toHaveBeenCalledWith('ASJP record 1: unresolved endpoint(s)', 'zzz', 'zzy');
      expect(() => addASJPLexicalDistances('<html>', () => undefined)).toThrow('header');
    } finally {
      warn.mockRestore();
    }
  });
});
