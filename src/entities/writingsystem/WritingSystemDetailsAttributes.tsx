import React from 'react';

import DetailsField from '@widgets/details/ui/DetailsField';
import DetailsSection from '@widgets/details/ui/DetailsSection';

import ContextIcon from '@shared/ui/ContextIcon';
import CountOfPeople from '@shared/ui/CountOfPeople';

import { WritingSystemData } from './WritingSystemTypes';

type Props = {
  writingSystem: WritingSystemData;
};

const WritingSystemDetailsAttributes: React.FC<Props> = ({ writingSystem }) => {
  const { population, rightToLeft, sample, scope, unicodeVersion } = writingSystem;

  return (
    <DetailsSection title="Attributes">
      <DetailsField title="Scope">{scope}</DetailsField>
      {rightToLeft != null && (
        <DetailsField title="Direction">
          {rightToLeft ? 'Right to Left' : 'Left to Right'}
        </DetailsField>
      )}
      {sample && <DetailsField title="Sample">{sample}</DetailsField>}
      {writingSystem.characters && (
        <DetailsField title="Characters">
          {Array.from(writingSystem.characters ?? []).join('\u200B')}
        </DetailsField>
      )}
      <DetailsField title="Unicode Support">
        {unicodeVersion != null ? (
          `since version ${unicodeVersion}`
        ) : (
          <em>Not supported by Unicode</em>
        )}
      </DetailsField>
      {(population ?? 0) > 100 && ( // Values less than 100 are suspicious and probably spurious
        <DetailsField
          title={
            <div className="flex items-center">
              Population
              <ContextIcon>
                Population estimates and language/region associations have been developed so far
                focused on language data, the writing system data has clear gaps. Take particular
                caution when interpreting data for constructed writing systems and writing system
                groups.
              </ContextIcon>
            </div>
          }
        >
          <CountOfPeople count={population} />
        </DetailsField>
      )}
    </DetailsSection>
  );
};

export default WritingSystemDetailsAttributes;
