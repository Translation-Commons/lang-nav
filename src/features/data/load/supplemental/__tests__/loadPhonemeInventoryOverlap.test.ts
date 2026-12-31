import { readFileSync } from 'node:fs';

import { expect, it, vi } from 'vitest';

import { getBaseLanguageData } from '@entities/language/LanguageTypes';

import { loadPhonemeInventoryOverlap } from '../loadPhonemeInventoryOverlap';

it('loads the shipped comparison file and preserves every observation in both indexes', async () => {
  const path = 'data/tc/phoneme_inventory_overlap.tsv';
  const tsv = readFileSync('public/' + path, 'utf8');
  const rows = tsv
    .trim()
    .split(/\r?\n/)
    .filter((line) => !line.startsWith('#'))
    .slice(1);
  const pairs = rows.map((line) => line.split('\t'));
  const ids = new Set(pairs.flatMap(([a, b]) => [a, b]));
  const languages = new Map([...ids].map((id) => [id, getBaseLanguageData(id, id)]));
  const fetchFile = vi.fn().mockResolvedValue(new Response(tsv));
  vi.stubGlobal('fetch', fetchFile);
  try {
    await loadPhonemeInventoryOverlap((id) => languages.get(id));
    expect(fetchFile).toHaveBeenCalledWith(path);
    expect(pairs).toHaveLength(295);
    expect(ids.size).toBe(30);
    for (const [a, b, raw] of pairs) {
      const observation = languages.get(a)?.phonemeInventoryComparisons?.get(b);
      expect(observation?.jaccard).toBe(Number(raw));
      expect(languages.get(b)?.phonemeInventoryComparisons?.get(a)).toBe(observation);
    }
  } finally {
    vi.unstubAllGlobals();
  }
});
