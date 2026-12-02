import { ArrowDownUpIcon } from 'lucide-react';
import React from 'react';

import usePageParams from '@features/params/usePageParams';

import TransformOptionsPopup from '../TransformOptionsPopup';

import FieldDropdown from './FieldDropdown';
import SortDirectionSelector from './SortDirectionSelector';

type Props = {
  showActive?: boolean;
};

const SortPopupCard: React.FC<Props> = ({ showActive = true }) => {
  const { sortBy } = usePageParams();

  return (
    <TransformOptionsPopup
      label={
        <>
          <ArrowDownUpIcon />
          <div className="truncate text-ellipsis">{sortBy}</div>
        </>
      }
      options={{
        'Sort By': <FieldDropdown pageParam="sortBy" />,
        'Sort Direction': <SortDirectionSelector pageParam="sortBehavior" />,
        'Secondary Sort By': <FieldDropdown pageParam="secondarySortBy" />,
        'Secondary Sort Direction': <SortDirectionSelector pageParam="secondarySortBehavior" />,
      }}
      isActive={showActive ? true : false}
    />
  );
};

export default SortPopupCard;
