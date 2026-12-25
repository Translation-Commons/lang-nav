import React from 'react';

import MiniCardList from '@widgets/cardlists/MiniCardList';
import DetailsSection from '@widgets/details/ui/DetailsSection';

import { useDataContext } from '@features/data/context/useDataContext';

import type { LanguageData } from '../LanguageTypes';

import { getRelatedLanguages } from './getRelatedLanguages';

const LanguageDetailsRelatedLanguages: React.FC<{ lang: LanguageData }> = ({ lang }) => {
  const { getCLDRLanguage } = useDataContext();
  const fallbacks = getRelatedLanguages(lang, getCLDRLanguage);
  const compared = Array.from(
    lang.phonemeInventoryComparisons?.values() ?? [],
    ({ first, second }) => (first.ID === lang.ID ? second : first),
  );
  const count = new Set([...fallbacks, ...compared].map((language) => language.ID)).size;
  if (!count) return null;

  return (
    <DetailsSection score={count} startCollapsed title="Related Languages">
      {fallbacks.length > 0 && (
        <>
          <p className="text-xs mb-4">
            These are outgoing language fallback matches from CLDR&apos;s written language matching
            data. They are not measurements of mutual intelligibility, and the reverse relationship
            is not inferred.
          </p>
          <MiniCardList ents={fallbacks} labelSource="name and code" />
        </>
      )}
      {compared.length > 0 && (
        <>
          <h3>Phoneme inventories compared (PHOIBLE)</h3>
          <p className="text-xs mb-4">
            These languages have a Jaccard similarity comparison calculated from PHOIBLE phoneme
            inventories. A card means a comparison is available, not that similarity is high or the
            languages are mutually intelligible.
          </p>
          <MiniCardList ents={compared} labelSource="name and code" />
        </>
      )}
    </DetailsSection>
  );
};

export default LanguageDetailsRelatedLanguages;
