import type { LanguageData } from '@entities/language/LanguageTypes';

import { parseLanguageUse } from '@strings/LanguageUseStrings';

export async function loadLanguageUse(
  getLanguage: (id: string) => LanguageData | undefined,
): Promise<void> {
  await fetch('data/tc/languageUse.tsv')
    .then((res) => res.text())
    .then((text) =>
      text
        .split('\n')
        .slice(1) // Remove the header row
        .filter((line) => line.trim() !== '' && !line.startsWith('#')),
    )
    .then((lines) =>
      lines.forEach((line) => {
        const parts = line.split('\t');
        const lang = getLanguage(parts[0]);
        if (!lang || parts.length < 2) return;
        lang.primaryUse = parseLanguageUse(parts[1].trim());
      }),
    )
    .catch((err) => console.error('Error loading language use data:', err));
}
