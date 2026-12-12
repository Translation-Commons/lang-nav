import { WholeWordIcon } from 'lucide-react';
import React from 'react';

import { View } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';

import FieldDropdown from '../sorting/FieldDropdown';
import TransformOptionsPopup from '../TransformOptionsPopup';

import Field from './Field';

const MAP_CONTROL_NAME = 'Label entries by';

type Props = { showLabelOnButton?: boolean };

const FieldFocusSelector: React.FC<Props> = ({ showLabelOnButton = true }) => {
  const { view, fieldFocus } = usePageParams();

  // Table view manages columns differently. The icon-only button sits on a map, which can show
  // in any view.
  if (view === View.Table && showLabelOnButton) return null;

  return (
    <TransformOptionsPopup
      description={
        view === View.Map || !showLabelOnButton
          ? 'Locations will be labeled by this text.'
          : 'This text will be included in the display of the entity.'
      }
      isActive={fieldFocus != Field.None}
      compactLabel={showLabelOnButton ? undefined : MAP_CONTROL_NAME}
      title={showLabelOnButton ? undefined : `${MAP_CONTROL_NAME}: ${fieldFocus}`}
      label={
        <>
          <WholeWordIcon />
          {showLabelOnButton && (
            <div
              className={'truncate text-ellipsis' + (fieldFocus === Field.None ? ' hidden' : '')}
            >
              {fieldFocus}
            </div>
          )}
        </>
      }
      options={{
        'Field Focus': <FieldDropdown pageParam="fieldFocus" />,
      }}
    />
  );
};

export default FieldFocusSelector;
