import React from 'react';

import { LanguageData } from '@entities/language/LanguageTypes';

import DigitalSupportCellIcon from './DigitalSupportCellIcon';
import { useDigitalSupportContext } from './DigitalSupportContext';
import { DigitalSupportColumn } from './DigitalSupportTypes';
import { getDigitalSupportGroupScore } from './getDigitalSupportScorecard';

type Props = DigitalSupportColumn & {
  ent: LanguageData;
};

const DigitalSupportCellDisplay: React.FC<Props> = ({ ent, tier, cat, factor }) => {
  const { visible } = useDigitalSupportContext();
  const score = getDigitalSupportGroupScore(ent, visible.ai, tier, cat, factor);

  return <DigitalSupportCellIcon score={score} />;
};

export default DigitalSupportCellDisplay;
