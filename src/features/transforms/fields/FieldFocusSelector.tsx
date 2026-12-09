import { WholeWordIcon } from 'lucide-react';
import React from 'react';

import { View } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';

import FieldDropdown from '../sorting/FieldDropdown';
import TransformOptionsPopup from '../TransformOptionsPopup';

import Field from './Field';

const MAP_CONTROL_NAME = 'Label locations by';

type Props = { isMapControl?: boolean };

const FieldFocusSelector: React.FC<Props> = ({ isMapControl = false }) => {
  const { view, fieldFocus } = usePageParams();

  // Table view manages columns differently
  if (view === View.Table && !isMapControl) return null;

  return (
    <TransformOptionsPopup
      description={
        view === View.Map || isMapControl
          ? 'Locations will be labeled by this text.'
          : 'This text will be included in the display of the entity.'
      }
      isActive={fieldFocus != Field.None}
      compactLabel={isMapControl ? MAP_CONTROL_NAME : undefined}
      title={isMapControl ? `${MAP_CONTROL_NAME}: ${fieldFocus}` : undefined}
      label={
        <>
          <WholeWordIcon />
          {!isMapControl && (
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
