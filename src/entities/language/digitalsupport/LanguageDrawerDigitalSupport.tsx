import React, { useMemo } from 'react';

import LangNavPageName from '@pages/LangNavPageName';

import { getDetailsSectionAnchorID } from '@widgets/details/ui/DetailsSection';
import DrawerDetailsField from '@widgets/details/ui/DrawerDetailsField';
import DrawerDetailsSection from '@widgets/details/ui/DrawerDetailsSection';

import InternalLinkButton from '@features/params/InternalLinkButton';

import { getDigitalSupportScorecard } from '@entities/tech/digitalSupport/getDigitalSupportScorecard';
import { EntityType } from '@entities/types/EntityTypes';

import {
  DIGITAL_SUPPORT_SECTION_TITLE,
  getDigitalSupportTierLabel,
} from '@strings/DigitalSupportStrings';

import type { LanguageData } from '../LanguageTypes';

import DigitalSupportScore from './DigitalSupportScore';

type Props = {
  lang: LanguageData;
};

/** A one-line-per-tier overview, the full breakdown lives in the Language Details view. */
const LanguageDrawerDigitalSupport: React.FC<Props> = ({ lang }) => {
  const scorecard = useMemo(() => getDigitalSupportScorecard(lang), [lang]);

  return (
    <DrawerDetailsSection title={DIGITAL_SUPPORT_SECTION_TITLE}>
      {scorecard.map(({ tier, score }) => (
        <DrawerDetailsField key={tier} label={getDigitalSupportTierLabel(tier)}>
          <DigitalSupportScore score={score} />
        </DrawerDetailsField>
      ))}
      <div className="px-2 py-2">
        <InternalLinkButton
          page={LangNavPageName.Details}
          params={{ cmpID: lang.ID, entType: EntityType.Language }}
          hash={getDetailsSectionAnchorID(DIGITAL_SUPPORT_SECTION_TITLE)}
          variant="ghost"
        >
          View Digital Support details
        </InternalLinkButton>
      </div>
    </DrawerDetailsSection>
  );
};

export default LanguageDrawerDigitalSupport;
