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

/**
 * Drops sign languages, and macrolanguages whose members are also listed (to avoid counting
 * speakers twice). A dropped macrolanguage's support goes to its standard or largest member.
 */
export function getCoverageLanguages(langs: LanguageData[]): {
  langs: LanguageData[];
  /** Language ID -> macrolanguages it inherits support from. */
  inherited: Map<string, LanguageData[]>;
} {
  const spoken = langs.filter((lang) => lang.modality !== LanguageModality.Sign);
  const byId = new Map(spoken.map((lang) => [lang.ID, lang]));
  const heirOf = new Map<string, string>();

  for (const macro of spoken) {
    if (macro.scope !== LanguageScope.Macrolanguage) continue;
    const members = macro.childLanguages.filter((child) => byId.has(child.ID));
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

export function computeCoverageData(input: LanguageData[]): CoverageData {
  const { langs, inherited } = getCoverageLanguages(input);
  const languages = langs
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

export type UnsupportedSummary = {
  languageCount: number;
  speakerCount: number;
  /** The largest languages with none of the technologies, largest first. */
  largest: CoverageLanguage[];
};

/** Languages that none of the charted technologies support. */
export function getUnsupportedSummary(data: CoverageData, limit = 8): UnsupportedSummary {
  const anySupport = new Uint8Array(data.languages.length);
  data.rows.forEach((row) => row.supported.forEach((i) => (anySupport[i] = 1)));
  const unsupported = data.languages.filter((_, i) => !anySupport[i]);
  return {
    languageCount: unsupported.length,
    speakerCount: unsupported.reduce((sum, l) => sum + l.pop, 0),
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
