import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

import { PageParamKey, PageParams } from '@features/params/PageParamTypes';
import type { Suggestion } from '@features/params/Suggestion';
import usePageParams from '@features/params/usePageParams';

import { getEntityTypeLabelPlural } from '@entities/lib/getEntityName';

import EntitySearchCombobox from './EntitySearchCombobox';
import useSearchSuggestions from './useSearchSuggestions';

type Props = {
  getNewParams?: (value: Suggestion) => Partial<PageParams>;
};

const SearchCombobox: React.FC<Props> = ({ getNewParams }) => {
  const { entType, updatePageParams } = usePageParams();
  const getSearchSuggestions = useSearchSuggestions();
  const navigate = useNavigate();

  const onSelect = useCallback(
    (value: Suggestion) => {
      if (getNewParams) {
        updatePageParams(getNewParams(value));
      } else if (value.entID != null) {
        navigate(`/details?cmpID=${value.entID}`);
      }
    },
    [updatePageParams, getNewParams],
  );

  return (
    <EntitySearchCombobox
      getSuggestions={getSearchSuggestions}
      onSelect={onSelect}
      placeholder={'search ' + getEntityTypeLabelPlural(entType)}
      className="min-w-[300px]"
      pageParameter={PageParamKey.cmpID}
    />
  );
};

export default SearchCombobox;
