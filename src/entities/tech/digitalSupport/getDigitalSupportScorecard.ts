import type { LanguageData } from '@entities/language/LanguageTypes';

import { sumBy } from '@shared/lib/setUtils';

import {
  AllDigitalSupportTiers,
  DIGITAL_SUPPORT_INCLUDE_AI_BY_DEFAULT,
  DigitalSupportCategory,
  DigitalSupportCategoryFactors,
  DigitalSupportFactor,
  DigitalSupportTier,
  DigitalSupportTierCategories,
  isCategoryAI,
} from './DigitalSupportTypes';
import getDigitalSupportFactorScore from './getDigitalSupportFactorScore';

/**
 * Scores a tier (when `cat` is omitted), a category (when `factor` is omitted) or a single factor,
 * on the same 0-100 scale. Tiers average their categories and categories average their factors.
 */
export function getDigitalSupportGroupScore(
  ent: LanguageData,
  includeAI: boolean,
  tier: DigitalSupportTier,
  cat?: DigitalSupportCategory,
  factor?: DigitalSupportFactor,
): number {
  if (cat == null) {
    const categories = DigitalSupportTierCategories[tier].filter(
      (cat) => includeAI || !isCategoryAI(cat),
    );
    return (
      sumBy(categories, (cat) => getDigitalSupportGroupScore(ent, includeAI, tier, cat)) /
      categories.length
    );
  }
  if (factor == null) {
    // Max out at 400 points from the category's factors
    return (
      Math.min(
        sumBy(DigitalSupportCategoryFactors[cat], (f) => getDigitalSupportFactorScore(ent, f)),
        400,
      ) / Math.min(DigitalSupportCategoryFactors[cat].length, 4)
    );
  }
  return getDigitalSupportFactorScore(ent, factor);
}

export type DigitalSupportFactorScore = {
  factor: DigitalSupportFactor;
  score: number;
};

export type DigitalSupportCategoryScore = {
  cat: DigitalSupportCategory;
  score: number;
  /** AI categories are only part of the tier score when AI products are included. */
  isCountedInTier: boolean;
  factors: DigitalSupportFactorScore[];
};

export type DigitalSupportTierScore = {
  tier: DigitalSupportTier;
  score: number;
  categories: DigitalSupportCategoryScore[];
};

/** The full tier > category > factor breakdown of the scorecard for one language. */
export function getDigitalSupportScorecard(
  lang: LanguageData,
  includeAI = DIGITAL_SUPPORT_INCLUDE_AI_BY_DEFAULT,
): DigitalSupportTierScore[] {
  return AllDigitalSupportTiers.map((tier) => ({
    tier,
    score: getDigitalSupportGroupScore(lang, includeAI, tier),
    categories: DigitalSupportTierCategories[tier].map((cat) => ({
      cat,
      score: getDigitalSupportGroupScore(lang, includeAI, tier, cat),
      isCountedInTier: includeAI || !isCategoryAI(cat),
      factors: DigitalSupportCategoryFactors[cat].map((factor) => ({
        factor,
        score: getDigitalSupportFactorScore(lang, factor),
      })),
    })),
  }));
}
