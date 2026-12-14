import { LanguageData, LanguageScope } from '@entities/language/LanguageTypes';
import { LanguageModality } from '@entities/language/writing/LanguageModality';

export function getLanguagePopulation(lang: LanguageData): number {
  return lang.pop.overall ?? lang.pop.rough ?? 0;
}

/** Families, dialects and other groupings would double count speakers. */
const COVERAGE_SCOPES = new Set([LanguageScope.Language, LanguageScope.Macrolanguage]);

export type CoverageLanguages = {
  langs: LanguageData[];
  inherited: Map<string, LanguageData[]>;
};

function getPresentMembers(macro: LanguageData, byId: Map<string, LanguageData>): LanguageData[] {
  const members: LanguageData[] = [];
  const seen = new Set([macro.ID]);
  const stack = [...macro.childLanguages];
  while (stack.length > 0) {
    const child = stack.pop()!;
    if (seen.has(child.ID)) continue;
    seen.add(child.ID);
    const present = byId.get(child.ID);
    if (present) members.push(present);
    stack.push(...child.childLanguages);
  }
  return members;
}

/**
 * Drops macrolanguages whose members are kept, passing their support to the standard or
 * largest member. Run on the unfiltered list so filters can't change who inherits what.
 */
export function getCoverageLanguages(all: LanguageData[]): CoverageLanguages {
  const spoken = all.filter(
    (lang) => lang.modality !== LanguageModality.Sign && COVERAGE_SCOPES.has(lang.scope!),
  );
  const byId = new Map(spoken.map((lang) => [lang.ID, lang]));
  const heirOf = new Map<string, string>();

  for (const macro of spoken) {
    if (macro.scope !== LanguageScope.Macrolanguage) continue;
    const members = getPresentMembers(macro, byId);
    if (members.length === 0) continue;
    const standard = macro.standardLanguage ? byId.get(macro.standardLanguage.ID) : undefined;
    const heir =
      standard && standard !== macro
        ? standard
        : members.reduce((a, b) => (getLanguagePopulation(b) > getLanguagePopulation(a) ? b : a));
    heirOf.set(macro.ID, heir.ID);
  }

  const inherited = new Map<string, LanguageData[]>();
  for (const [macroId, firstHeir] of heirOf) {
    let heirId = firstHeir;
    for (let hops = 0; heirOf.has(heirId) && hops < heirOf.size; hops++)
      heirId = heirOf.get(heirId)!;
    if (heirOf.has(heirId)) continue; // a cycle; no language left to carry the support
    inherited.set(heirId, [...(inherited.get(heirId) ?? []), byId.get(macroId)!]);
  }

  return { langs: spoken.filter((lang) => !heirOf.has(lang.ID)), inherited };
}
