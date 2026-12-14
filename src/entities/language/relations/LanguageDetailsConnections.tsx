import React from 'react';

import DetailsField from '@widgets/details/ui/DetailsField';
import DetailsSection from '@widgets/details/ui/DetailsSection';

import HoverableEntityName from '@features/layers/hovercard/HoverableEntityName';

import CommaSeparated from '@shared/ui/CommaSeparated';

import type { LanguageData } from '../LanguageTypes';

const LanguageDetailsConnections: React.FC<{ lang: LanguageData }> = ({ lang }) => {
  const { ISO, Glottolog, variants, equivalentVariant } = lang;

  return (
    <DetailsSection startCollapsed={true} title="Connections">
      {ISO.parentLanguage && (
        <DetailsField title="ISO group">
          <HoverableEntityName ent={ISO.parentLanguage} />
        </DetailsField>
      )}
      {Glottolog.parentLanguage && (
        <DetailsField title="Glottolog group">
          <HoverableEntityName ent={Glottolog.parentLanguage} />
        </DetailsField>
      )}
      {equivalentVariant && (
        <DetailsField title="Equivalent Variant">
          <HoverableEntityName ent={equivalentVariant} labelSource="name and code" />
        </DetailsField>
      )}
      {variants && variants.length > 0 && (
        <DetailsField title="Variants">
          <CommaSeparated>
            {variants.map((v) => (
              <HoverableEntityName key={v.ID} ent={v} labelSource="name and code" />
            ))}
          </CommaSeparated>
        </DetailsField>
      )}
    </DetailsSection>
  );
};

export default LanguageDetailsConnections;
