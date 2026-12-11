import type { LanguageData } from '../LanguageTypes';

type LanguageLookup = (id: string) => LanguageData | undefined;

/**
 * Resolves the outgoing pure-language CLDR matches for a language.
 *
 * CLDR language matching is directional: `desired` is the current language and
 * `supported` is the fallback language. This intentionally does not infer the
 * reverse relationship or include locale/script/region matching rules.
 */
export function getRelatedLanguages(
  language: LanguageData,
  getCLDRLanguage: LanguageLookup,
): LanguageData[] {
  const seen = new Set<string>();

  return (language.CLDR.languageMatch ?? []).reduce<LanguageData[]>((related, match) => {
    const relatedLanguage = getCLDRLanguage(match.supported);
    if (relatedLanguage == null || relatedLanguage.ID === language.ID) return related;
    if (seen.has(relatedLanguage.ID)) return related;

    seen.add(relatedLanguage.ID);
    related.push(relatedLanguage);
    return related;
  }, []);
}
