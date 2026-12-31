import type { DataGetters } from '@features/data/context/useDataContext';

const FILE = 'data/tc/asjp_lexical_distance.tsv';

export async function loadASJPLexicalDistance(getLanguage: DataGetters['getLanguage']) {
  try {
    const response = await fetch(FILE);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const counts = addASJPLexicalDistances(await response.text(), getLanguage);
    if (counts.added !== counts.parsed) console.warn(FILE, counts);
  } catch (error) {
    console.error(`Could not load ${FILE}`, error);
  }
}

export function addASJPLexicalDistances(text: string, getLanguage: DataGetters['getLanguage']) {
  const lines = text.split(/\r?\n/).filter((line) => line.trim() && !line.startsWith('#'));
  if (lines.shift() !== 'ISO 639-3 A\tISO 639-3 B\tPMI Lexical Distance') {
    throw new Error('Invalid ASJP lexical distance header');
  }

  const counts = {
    parsed: lines.length,
    added: 0,
    missing: 0,
    invalid: 0,
    unresolved: 0,
    unresolvedA: 0,
    unresolvedB: 0,
    self: 0,
    duplicates: 0,
    conflicts: 0,
  };
  for (const [index, line] of lines.entries()) {
    const fields = line.split('\t');
    const [a, b, raw] = fields;
    if (fields.length !== 3 || !/^[a-z]{3}$/.test(a) || !/^[a-z]{3}$/.test(b)) {
      counts.invalid++;
      continue;
    }
    if (!raw.trim()) {
      counts.missing++;
      continue;
    }
    const distance = Number(raw);
    if (!/^\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(raw) || distance > 1) {
      counts.invalid++;
      continue;
    }
    const first = getLanguage(a);
    const second = getLanguage(b);
    if (!first || !second) {
      counts.unresolved++;
      if (!first) counts.unresolvedA++;
      if (!second) counts.unresolvedB++;
      console.warn(
        `ASJP record ${index + 1}: unresolved endpoint(s)`,
        !first ? a : '',
        !second ? b : '',
      );
      continue;
    }
    if (first.ID === second.ID) {
      counts.self++;
      continue;
    }
    const existing = first.asjpLexicalDistances?.get(second.ID);
    if (existing) {
      if (existing.distance === distance) counts.duplicates++;
      else counts.conflicts++;
      continue;
    }
    const observation = { first, second, distance };
    (first.asjpLexicalDistances ??= new Map()).set(second.ID, observation);
    (second.asjpLexicalDistances ??= new Map()).set(first.ID, observation);
    counts.added++;
  }
  return counts;
}
