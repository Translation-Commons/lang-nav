import { describe, expect, it } from 'vitest';

import {
  AllDigitalSupportTiers,
  DigitalSupportCategory,
  DigitalSupportCategoryFactors,
  DigitalSupportTier,
  DigitalSupportTierCategories,
  isCategoryAI,
} from '../DigitalSupportTypes';
import getDigitalSupportFactorScore from '../getDigitalSupportFactorScore';
import {
  getDigitalSupportGroupScore,
  getDigitalSupportScorecard,
} from '../getDigitalSupportScorecard';

import {
  getFullySupportedLanguage,
  getTechSupport,
  getTestLanguage,
  getWritingSystem,
} from './DigitalSupportTestLanguages';

describe('getDigitalSupportScorecard', () => {
  it('follows the tier, category and factor structure defined for the scorecard', () => {
    const scorecard = getDigitalSupportScorecard(getTestLanguage());

    expect(scorecard.map((t) => t.tier)).toEqual(AllDigitalSupportTiers);
    scorecard.forEach(({ tier, categories }) => {
      expect(categories.map((c) => c.cat)).toEqual(DigitalSupportTierCategories[tier]);
      categories.forEach(({ cat, factors }) =>
        expect(factors.map((f) => f.factor)).toEqual(DigitalSupportCategoryFactors[cat]),
      );
    });
  });

  it('scores every level at 100 when every factor is fully supported', () => {
    const scorecard = getDigitalSupportScorecard(getFullySupportedLanguage());

    scorecard.forEach((tier) => {
      expect(tier.score).toBe(100);
      tier.categories.forEach((category) => {
        expect(category.score).toBe(100);
        category.factors.forEach((factor) => expect(factor.score).toBe(100));
      });
    });
  });

  it.each([false, true])(
    'matches the scores shown on the /digital scorecard (includeAI = %s)',
    (includeAI) => {
      const lang = getTestLanguage({
        primaryWritingSystem: getWritingSystem('Latn', 1.1),
        techSupport: [getTechSupport('win11', { level: 1, maxLevel: 4 }), getTechSupport('Claude')],
      });

      getDigitalSupportScorecard(lang, includeAI).forEach(({ tier, score, categories }) => {
        expect(score).toBe(getDigitalSupportGroupScore(lang, includeAI, tier));
        categories.forEach(({ cat, score, factors }) => {
          expect(score).toBe(getDigitalSupportGroupScore(lang, includeAI, tier, cat));
          factors.forEach(({ factor, score }) =>
            expect(score).toBe(getDigitalSupportFactorScore(lang, factor)),
          );
        });
      });
    },
  );

  it('leaves AI products out of the tier score by default, like the scorecard', () => {
    const lang = getTestLanguage({
      techSupport: [getTechSupport('win11'), getTechSupport('Claude')],
    });
    const interfaces = getDigitalSupportScorecard(lang).find(
      (t) => t.tier === DigitalSupportTier.Interfaces,
    );
    const ai = interfaces?.categories.find(
      (c) => c.cat === DigitalSupportCategory.AIKnowledgeTools,
    );

    // Operating systems: 1 of 4 = 25, social media: 0, AI knowledge tools (excluded): 100
    expect(interfaces?.score).toBe(12.5);
    expect(ai?.score).toBe(100);
    expect(ai?.isCountedInTier).toBe(false);

    const withAI = getDigitalSupportScorecard(lang, true).find(
      (t) => t.tier === DigitalSupportTier.Interfaces,
    );
    expect(withAI?.score).toBeCloseTo(125 / 3);
    expect(withAI?.categories.every((c) => c.isCountedInTier)).toBe(true);
  });

  it('only flags AI categories as left out of the tier score', () => {
    getDigitalSupportScorecard(getTestLanguage()).forEach(({ categories }) =>
      categories.forEach(({ cat, isCountedInTier }) =>
        expect(isCountedInTier).toBe(!isCategoryAI(cat)),
      ),
    );
  });

  it('scores partial support levels proportionally', () => {
    const lang = getTestLanguage({
      techSupport: [getTechSupport('win11', { level: 2, maxLevel: 4 })],
    });
    const os = getDigitalSupportScorecard(lang)
      .flatMap((t) => t.categories)
      .find((c) => c.cat === DigitalSupportCategory.OperatingSystems);

    expect(os?.factors.map((f) => f.score)).toEqual([50, 0, 0, 0]);
    expect(os?.score).toBe(12.5);
  });
});
