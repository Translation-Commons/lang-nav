import React, { useMemo } from 'react';

import MiniCardList from '@widgets/cardlists/MiniCardList';
import DetailsSection from '@widgets/details/ui/DetailsSection';

import { useDataContext } from '@features/data/context/useDataContext';

import type { LanguageData } from '../LanguageTypes';

import { getRelatedLanguages } from './getRelatedLanguages';

const LanguageDetailsRelatedLanguages: React.FC<{ lang: LanguageData }> = ({ lang }) => {
  const { getCLDRLanguage } = useDataContext();
  const relatedLanguages = useMemo(
    () => getRelatedLanguages(lang, getCLDRLanguage),
    [lang, getCLDRLanguage],
  );

  if (relatedLanguages.length === 0) return null;

  return (
    <DetailsSection score={relatedLanguages.length} startCollapsed title="Related Languages">
      <p className="text-xs mb-4">
        These are outgoing language fallback matches from CLDR&apos;s written language matching
        data. They are not measurements of mutual intelligibility, and the reverse relationship is
        not inferred.
      </p>
      <MiniCardList ents={relatedLanguages} labelSource="name and code" />
    </DetailsSection>
  );
};

export default LanguageDetailsRelatedLanguages;
