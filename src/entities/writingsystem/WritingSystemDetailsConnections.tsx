import React from 'react';

import { DetailsFieldType } from '@widgets/details/DetailsTypes';
import DetailsField from '@widgets/details/ui/DetailsField';

import HoverableEntityName from '@features/layers/hovercard/HoverableEntityName';
import { useSortFunction } from '@features/transforms/sorting/sort';

import CommaSeparated from '@shared/ui/CommaSeparated';

import { WritingSystemData } from './WritingSystemTypes';

export const WritingSystemConnectionsFields: DetailsFieldType<WritingSystemData>[] = [
  {
    label: 'Languages',
    getContent: (ent) => {
      const { primaryLanguage, primaryLanguageCode, languages } = ent;
      if (primaryLanguage) return <HoverableEntityName ent={primaryLanguage} />;
      if (primaryLanguageCode) return primaryLanguageCode;
      if (languages && Object.values(languages).length > 0)
        return <HoverableEntityName ent={Object.values(languages)[0]} />;
      return null;
    },
    getExpandedContent: (ent) => (
      <CommaSeparated>
        {Object.values(ent.languages ?? [])
          .sort(useSortFunction())
          .map((lang) => (
            <HoverableEntityName key={lang.ID} ent={lang} />
          ))}
      </CommaSeparated>
    ),
    getHasData: (ent) => !!ent.primaryLanguageCode || !!Object.values(ent.languages ?? []).length,
  },
];

type Props = {
  writingSystem: WritingSystemData;
};

const WritingSystemDetailsConnections: React.FC<Props> = ({ writingSystem }) => {
  const {
    childWritingSystems,
    containsWritingSystems,
    languages,
    localesWhereExplicit,
    parentWritingSystem,
    primaryLanguage,
    primaryLanguageCode,
    territoryOfOrigin,
  } = writingSystem;
  const sortFunction = useSortFunction();

  return (
    <>
      {primaryLanguageCode != null && (
        <DetailsField title="Primary language">
          {primaryLanguage != null ? (
            <HoverableEntityName ent={primaryLanguage} />
          ) : (
            primaryLanguageCode
          )}
        </DetailsField>
      )}
      {languages && Object.values(languages).length > 0 && (
        <DetailsField title="Languages">
          <CommaSeparated>
            {Object.values(languages)
              .sort(sortFunction)
              .map((lang) => (
                <HoverableEntityName key={lang.ID} ent={lang} />
              ))}
          </CommaSeparated>
        </DetailsField>
      )}

      {territoryOfOrigin && (
        <DetailsField title="Territory of Origin">
          <HoverableEntityName ent={territoryOfOrigin} />
        </DetailsField>
      )}

      {localesWhereExplicit && localesWhereExplicit.length > 0 && (
        <DetailsField title="Locales (where writing system is explicit)">
          <CommaSeparated>
            {localesWhereExplicit
              .slice()
              .sort(sortFunction)
              .map((locale) => (
                <HoverableEntityName key={locale.ID} ent={locale} />
              ))}
          </CommaSeparated>
        </DetailsField>
      )}

      {parentWritingSystem && (
        <DetailsField title="Originated from">
          <HoverableEntityName ent={parentWritingSystem} />
        </DetailsField>
      )}
      {childWritingSystems && childWritingSystems.length > 0 && (
        <DetailsField title="Inspired">
          <CommaSeparated>
            {childWritingSystems
              .slice()
              .sort(sortFunction)
              .map((writingSystem) => (
                <HoverableEntityName key={writingSystem.ID} ent={writingSystem} />
              ))}
          </CommaSeparated>
        </DetailsField>
      )}
      {containsWritingSystems && containsWritingSystems.length > 0 && (
        <DetailsField title="Contains">
          <CommaSeparated>
            {containsWritingSystems.sort(sortFunction).map((writingSystem) => (
              <HoverableEntityName key={writingSystem.ID} ent={writingSystem} />
            ))}
          </CommaSeparated>
        </DetailsField>
      )}
      {writingSystem.outputKeyboards && writingSystem.outputKeyboards.length > 0 && (
        <DetailsField title="Keyboards">
          <CommaSeparated>
            {writingSystem.outputKeyboards.map((keyboard) => (
              <HoverableEntityName key={keyboard.ID} ent={keyboard} />
            ))}
          </CommaSeparated>
        </DetailsField>
      )}
    </>
  );
};
export default WritingSystemDetailsConnections;
