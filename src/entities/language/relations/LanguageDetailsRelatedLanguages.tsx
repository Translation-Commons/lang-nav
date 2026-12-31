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

  const lexicalPartners = Array.from(
    lang.asjpLexicalDistances?.values() ?? [],
    ({ first, second }) => (first.ID === lang.ID ? second : first),
  );
  const count = new Set([...relatedLanguages, ...lexicalPartners].map(({ ID }) => ID)).size;
  if (count === 0) return null;

  return (
    <DetailsSection score={count} startCollapsed title="Related Languages">
      {relatedLanguages.length > 0 && (
        <>
          <p className="text-xs mb-4">
            These are outgoing language fallback matches from CLDR&apos;s written language matching
            data. They are not measurements of mutual intelligibility, and the reverse relationship
            is not inferred.
          </p>
          <MiniCardList ents={relatedLanguages} labelSource="name and code" />
        </>
      )}
      {lexicalPartners.length > 0 && (
        <>
          <h3>Core vocabulary comparisons (ASJP)</h3>
          <p className="text-xs mb-4">
            Jäger&apos;s study compared these languages using ASJP word lists. Inclusion means a
            comparison is available, not necessarily high similarity or mutual intelligibility.
          </p>
          <MiniCardList ents={lexicalPartners} labelSource="name and code" />
        </>
      )}
    </DetailsSection>
  );
};

export default LanguageDetailsRelatedLanguages;
