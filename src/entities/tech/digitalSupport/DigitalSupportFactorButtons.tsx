import React from 'react';

import LangNavPageName from '@pages/LangNavPageName';

import InternalLinkButton from '@features/params/InternalLinkButton';
import { View } from '@features/params/PageParamTypes';
import Field from '@features/transforms/fields/Field';
import FieldSortButtonRow from '@features/transforms/sorting/FieldSortButtonRow';

import { EntityType } from '@entities/types/EntityTypes';

import { DigitalSupportFactor } from './DigitalSupportTypes';

/** Extra actions that can be done to get more details about context for a digital support factor */
const DigitalSupportFactorButtons: React.FC<{ factor: DigitalSupportFactor }> = ({ factor }) => {
  const field = getFactorField(factor);
  if (field) {
    return (
      <table>
        <tbody>
          <FieldSortButtonRow field={field} />
        </tbody>
      </table>
    );
  }

  if (factor === DigitalSupportFactor.Gboard || factor === DigitalSupportFactor.Keyman)
    return (
      <InternalLinkButton
        page={LangNavPageName.Explore}
        params={{ entType: EntityType.Keyboard, view: View.Table }}
      >
        See all keyboards
      </InternalLinkButton>
    );

  return null;
};

function getFactorField(factor: DigitalSupportFactor): Field | undefined {
  switch (factor) {
    case DigitalSupportFactor.BooksPublishedAnnually:
      return Field.BooksPublished;
    case DigitalSupportFactor.CLDR:
      return Field.CLDRCoverage;
    default:
      return undefined;
  }
}

export default DigitalSupportFactorButtons;
