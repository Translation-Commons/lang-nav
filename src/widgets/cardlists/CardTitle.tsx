import React from 'react';

import usePageParams from '@features/params/usePageParams';

import { LanguageCodeFormat } from '@entities/language/LanguageTypes';
import { EntityData, EntityType } from '@entities/types/EntityTypes';
import EntitySubtitle from '@entities/ui/EntitySubtitle';
import EntityTitle from '@entities/ui/EntityTitle';

import { cn } from '@shared/lib/utils';

const CardTitle: React.FC<{ ent?: EntityData }> = ({ ent }) => {
  const { languageCodeFormat } = usePageParams();
  const stackCodeBelow =
    languageCodeFormat === LanguageCodeFormat.PreferGlottocode &&
    (ent?.type === EntityType.Language || ent?.type === EntityType.Locale);

  return (
    <div className="text-lg">
      <div
        className={cn(
          'flex',
          stackCodeBelow
            ? 'flex-col items-start'
            : 'flex-wrap items-baseline justify-between gap-x-2 [&>strong]:flex-1 [&>strong]:basis-24',
        )}
      >
        <EntityTitle ent={ent} />
      </div>
      {hasSubtitle(ent) && <EntitySubtitle ent={ent} />}
    </div>
  );
};

const hasSubtitle = (ent?: EntityData) => {
  switch (ent?.type) {
    case EntityType.Language:
    case EntityType.Locale:
      return true;
    default:
      return false;
  }
};

export default CardTitle;
