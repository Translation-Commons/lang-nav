import React from 'react';


import { LanguageData } from '@entities/language/LanguageTypes';

import { sumBy } from '@shared/lib/setUtils';

import DigitalSupportCellIcon from './DigitalSupportCellIcon';
import { useDigitalSupportContext } from './DigitalSupportContext';
import {
  DigitalSupportCategory,
  DigitalSupportCategoryFactors,
  DigitalSupportColumn,
  DigitalSupportFactor,
  DigitalSupportTier,
  DigitalSupportTierCategories,
  isCategoryAI,
} from './DigitalSupportTypes';
import getDigitalSupportFactorScore from './getDigitalSupportFactorScore';

type Props = DigitalSupportColumn & {
  ent: LanguageData;
};

const DigitalSupportCellDisplay: React.FC<Props> = ({ ent, tier, cat, factor }) => {
  const { includeAI } = useDigitalSupportContext();
  const score = getGroupedDigitalSupportFactorScore(ent, includeAI, tier, cat, factor);

  return <DigitalSupportCellIcon score={score} />;
};

function getGroupedDigitalSupportFactorScore(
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
      sumBy(categories, (cat) =>
        getGroupedDigitalSupportFactorScore(ent, includeAI, tier, cat, undefined),
      ) / categories.length
    );
  }
  if (factor == null) {
    return (
      sumBy(DigitalSupportCategoryFactors[cat], (f) => getDigitalSupportFactorScore(ent, f)) /
      DigitalSupportCategoryFactors[cat].length
    );
  }
  return getDigitalSupportFactorScore(ent, factor);
}

export default DigitalSupportCellDisplay;
