import type { DataGetters } from '@features/data/context/useDataContext';

type LanguageLookup = DataGetters['getLanguage'];

export async function loadPhonemeInventoryOverlap(getLanguage: LanguageLookup) {
  const file = 'data/tc/phoneme_inventory_overlap.tsv';
  try {
    const response = await fetch(file);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const counts = addPhonemeInventoryComparisons(await response.text(), getLanguage);
    if (counts.parsed !== counts.added) console.warn(file, counts);
  } catch (error) {
    console.error('Error loading ' + file, error);
  }
}

export function addPhonemeInventoryComparisons(text: string, getLanguage: LanguageLookup) {
  const lines = text.split(/\r?\n/).filter((line) => line.trim() && !line.startsWith('#'));
  if (lines.shift() !== 'Glottocode A\tGlottocode B\tJaccard') {
    throw new Error('Missing PHOIBLE comparison header');
  }

  const counts = {
    parsed: lines.length,
    added: 0,
    invalid: 0,
    missing: 0,
    unresolvedA: 0,
    unresolvedB: 0,
    self: 0,
    duplicates: 0,
    conflicts: 0,
  };
  for (const line of lines) {
    const cells = line.split('\t').map((cell) => cell.trim());
    const [a, b, raw] = cells;
    if (cells.length > 3) {
      counts.invalid++;
      continue;
    }
    if (!raw) {
      counts.missing++;
      continue;
    }
    const jaccard = Number(raw);
    if (!/^\d*\.?\d+$/.test(raw) || !(jaccard >= 0 && jaccard <= 1)) {
      counts.invalid++;
      continue;
    }
    const first = getLanguage(a);
    const second = getLanguage(b ?? '');
    if (!first) counts.unresolvedA++;
    if (!second) counts.unresolvedB++;
    if (!first || !second) continue;
    if (first.ID === second.ID) {
      counts.self++;
      continue;
    }
    const existing = first.phonemeInventoryComparisons?.get(second.ID);
    if (existing) {
      if (existing.jaccard === jaccard) counts.duplicates++;
      else counts.conflicts++;
      continue;
    }
    const observation = { first, second, jaccard };
    (first.phonemeInventoryComparisons ??= new Map()).set(second.ID, observation);
    (second.phonemeInventoryComparisons ??= new Map()).set(first.ID, observation);
    counts.added++;
  }
  return counts;
}
