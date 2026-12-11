import { LanguageData, LanguageScope } from '@entities/language/LanguageTypes';
import { LanguageModality } from '@entities/language/writing/LanguageModality';
import {
  AllDigitalSupportTiers,
  DigitalSupportCategory,
  DigitalSupportCategoryFactors,
  DigitalSupportFactor,
  DigitalSupportTier,
  DigitalSupportTierCategories,
} from '@entities/tech/digitalSupport/DigitalSupportTypes';
import getDigitalSupportFactorScore from '@entities/tech/digitalSupport/getDigitalSupportFactorScore';

import { getDigitalSupportFactorLabel } from '@strings/DigitalSupportStrings';

/** Continuous factors; the chart only shows yes/no ones. */
const CONTINUOUS_FACTORS = new Set([
  DigitalSupportFactor.UnicodeEncoding,
  DigitalSupportFactor.BooksPublishedAnnually,
]);

export type CoverageRow = {
  factor: DigitalSupportFactor;
  cat: DigitalSupportCategory;
  tier: DigitalSupportTier;
  label: string;
  /** Column indices (into `CoverageData.languages`) of the languages this factor supports. */
  supported: number[];
  languageCount: number;
  speakerCount: number;
};

export type CoverageLanguage = {
  lang: LanguageData;
  pop: number;
};

export type CoverageData = {
  /** Largest language first. */
  languages: CoverageLanguage[];
  rows: CoverageRow[];
  totalSpeakers: number;
};

/** The rows of the chart in scorecard order, grouped by category. */
export const COVERAGE_ROW_FACTORS: {
  factor: DigitalSupportFactor;
  cat: DigitalSupportCategory;
  tier: DigitalSupportTier;
}[] = AllDigitalSupportTiers.flatMap((tier) =>
  DigitalSupportTierCategories[tier].flatMap((cat) =>
    DigitalSupportCategoryFactors[cat]
      .filter((factor) => !CONTINUOUS_FACTORS.has(factor))
      .map((factor) => ({ factor, cat, tier })),
  ),
);

/** "Gboard - Google Keyboard" reads as "Gboard" in a compact row label. */
export function getCoverageRowLabel(factor: DigitalSupportFactor): string {
  return getDigitalSupportFactorLabel(factor).split(' - ')[0];
}

export function isFactorSupported(lang: LanguageData, factor: DigitalSupportFactor): boolean {
  const score = getDigitalSupportFactorScore(lang, factor);
  return Number.isFinite(score) && score > 0;
}

export function getLanguagePopulation(lang: LanguageData): number {
  return lang.pop.overall ?? lang.pop.rough ?? 0;
}

/** Families, dialects and other groupings would double count speakers. */
const COVERAGE_SCOPES = new Set([LanguageScope.Language, LanguageScope.Macrolanguage]);

export type CoverageLanguages = {
  /** Languages the chart can show, before any filters. */
  langs: LanguageData[];
  /** Language ID -> macrolanguages it inherits support from. */
  inherited: Map<string, LanguageData[]>;
};

/** Members of a macrolanguage that are in `byId`, at any depth. */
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
 * Keeps spoken languages and macrolanguages. Drops a macrolanguage when its members are also
 * kept (to avoid counting speakers twice) and gives its support to its standard or largest
 * member. Run this on the unfiltered list so filters can't change who inherits what.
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

  // Follow nested macrolanguages down to a kept language.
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

/**
 * `input` may be a filtered list. Pass `coverage` from the unfiltered list so a filtered-out
 * macrolanguage still passes its support on.
 */
export function computeCoverageData(
  input: LanguageData[],
  coverage: CoverageLanguages = getCoverageLanguages(input),
): CoverageData {
  const { inherited } = coverage;
  const kept = new Set(coverage.langs);
  const languages = input
    .filter((lang) => kept.has(lang))
    .map((lang) => ({ lang, pop: getLanguagePopulation(lang) }))
    .sort((a, b) => b.pop - a.pop || a.lang.nameDisplay.localeCompare(b.lang.nameDisplay));
  const totalSpeakers = languages.reduce((sum, l) => sum + l.pop, 0);

  const rows = COVERAGE_ROW_FACTORS.map(({ factor, cat, tier }) => {
    const supported: number[] = [];
    let speakerCount = 0;
    languages.forEach(({ lang, pop }, i) => {
      const isSupported =
        isFactorSupported(lang, factor) ||
        (inherited.get(lang.ID) ?? []).some((macro) => isFactorSupported(macro, factor));
      if (!isSupported) return;
      supported.push(i);
      speakerCount += pop;
    });
    return {
      factor,
      cat,
      tier,
      label: getCoverageRowLabel(factor),
      supported,
      languageCount: supported.length,
      speakerCount,
    };
  });

  return { languages, rows, totalSpeakers };
}

/** Which tools "Who is left out" counts. */
export enum ToolGroup {
  All = 'all',
  Communication = 'communication',
  Content = 'content',
  Interfaces = 'interfaces',
  AI = 'ai',
}

export function isRowInGroup(row: CoverageRow, group: ToolGroup): boolean {
  switch (group) {
    case ToolGroup.All:
      return true;
    case ToolGroup.Communication:
      return row.tier === DigitalSupportTier.Communication;
    case ToolGroup.Content:
      return row.tier === DigitalSupportTier.Content;
    case ToolGroup.Interfaces:
      return row.tier === DigitalSupportTier.Interfaces;
    case ToolGroup.AI:
      return row.cat === DigitalSupportCategory.AIKnowledgeTools;
  }
}

/** 0 means "no tools at all"; otherwise languages supported by under this share of the tools. */
export type SupportThreshold = 0 | 0.1 | 0.25 | 0.5;

export type UnsupportedLanguage = CoverageLanguage & {
  /** How many of the group's tools support it. */
  toolCount: number;
};

export type UnsupportedSummary = {
  languageCount: number;
  speakerCount: number;
  /** Tools in the group. */
  toolTotal: number;
  /** The largest matching languages, largest first. */
  largest: UnsupportedLanguage[];
};

/** Languages supported by none (or under a share) of the tools in a group. */
export function getUnsupportedSummary(
  data: CoverageData,
  {
    group = ToolGroup.All,
    threshold = 0,
    limit = 8,
  }: { group?: ToolGroup; threshold?: SupportThreshold; limit?: number } = {},
): UnsupportedSummary {
  const rows = data.rows.filter((row) => isRowInGroup(row, group));
  const counts = new Uint16Array(data.languages.length);
  rows.forEach((row) => row.supported.forEach((i) => counts[i]++));
  const matches = (count: number) =>
    threshold === 0 ? count === 0 : count / (rows.length || 1) < threshold;

  const unsupported: UnsupportedLanguage[] = [];
  data.languages.forEach((l, i) => {
    if (matches(counts[i])) unsupported.push({ ...l, toolCount: counts[i] });
  });
  return {
    languageCount: unsupported.length,
    speakerCount: unsupported.reduce((sum, l) => sum + l.pop, 0),
    toolTotal: rows.length,
    largest: unsupported.slice(0, limit),
  };
}

export enum CoverageMode {
  /** Every language gets the same width. */
  Languages = 'languages',
  /** Each language's width is its share of all speakers. */
  Speakers = 'speakers',
}

/** Column x and width as fractions (0-1) of the plot width. */
export function getColumnSpans(
  data: CoverageData,
  mode: CoverageMode,
): { x: Float64Array; w: Float64Array } {
  const n = data.languages.length;
  const x = new Float64Array(n);
  const w = new Float64Array(n);
  if (mode === CoverageMode.Languages || data.totalSpeakers <= 0) {
    for (let i = 0; i < n; i++) {
      x[i] = i / n;
      w[i] = 1 / n;
    }
    return { x, w };
  }
  let cumulative = 0;
  data.languages.forEach(({ pop }, i) => {
    x[i] = cumulative / data.totalSpeakers;
    w[i] = pop / data.totalSpeakers;
    cumulative += pop;
  });
  return { x, w };
}

/** Column at a position (0-1). */
export function getColumnAt(spans: { x: Float64Array }, position: number): number {
  const { x } = spans;
  if (x.length === 0 || position < 0 || position > 1) return -1;
  let lo = 0;
  let hi = x.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (x[mid] <= position) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}
