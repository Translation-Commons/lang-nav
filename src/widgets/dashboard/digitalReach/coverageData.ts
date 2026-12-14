import { LanguageData } from '@entities/language/LanguageTypes';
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

import {
  CoverageLanguages,
  getCoverageLanguages,
  getLanguagePopulation,
} from './coverageLanguages';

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
  supported: number[];
  languageCount: number;
  speakerCount: number;
};

export type CoverageLanguage = {
  lang: LanguageData;
  pop: number;
};

export type CoverageData = {
  languages: CoverageLanguage[];
  rows: CoverageRow[];
  totalSpeakers: number;
};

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

export function getCoverageRowLabel(factor: DigitalSupportFactor): string {
  return getDigitalSupportFactorLabel(factor).split(' - ')[0];
}

export function isFactorSupported(lang: LanguageData, factor: DigitalSupportFactor): boolean {
  const score = getDigitalSupportFactorScore(lang, factor);
  return Number.isFinite(score) && score > 0;
}

/** Pass `coverage` from the unfiltered list so a filtered-out macrolanguage keeps passing on support. */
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
