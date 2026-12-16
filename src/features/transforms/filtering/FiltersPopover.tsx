import { FilterIcon } from 'lucide-react';
import React from 'react';

import { useDataVizParams } from '@features/params/DataVizParamsProvider';
import usePageParams from '@features/params/usePageParams';

import { EntityData } from '@entities/types/EntityTypes';

import { Badge } from '@shared/ui/badge';
import { Button } from '@shared/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@shared/ui/popover';
import { Toggle } from '@shared/ui/toggle';

import { getFilterFields, isFieldApplicable } from '../fields/FieldApplicability';
import TransformEnum from '../TransformEnum';

import FilterBreakdown from './FilterBreakdown';
import isFilterActive from './isFilterActive';
import useFilteredEntities from './useFilteredEntities';

type Props = {
  label?: string;
  enableShowInSidebarButton?: boolean;
  ents?: EntityData[];
  buttonSize?: 'default' | 'icon-sm' | 'icon-lg';
};

const FiltersPopover: React.FC<Props> = ({
  label = 'filters',
  enableShowInSidebarButton = true,
  ents,
  buttonSize,
}) => {
  const params = usePageParams();
  const { allEntities } = useFilteredEntities({});
  const { isFilterPanelOpen, toggleFilterPanel } = useDataVizParams();
  const activeFilters = getFilterFields().filter(
    (f) => isFilterActive(f, params) && isFieldApplicable(f, TransformEnum.Filter, params.entType),
  );

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="outline" size={buttonSize} aria-label="Filter options">
            <FilterIcon />
            {label}
            {buttonSize !== 'icon-sm' && (
              <Badge variant={activeFilters.length > 0 ? 'default' : 'outline'}>
                {activeFilters.length.toLocaleString()}
              </Badge>
            )}
          </Button>
        }
      />
      <PopoverContent className="w-fit">
        {params.paramsLevel === 'global' && enableShowInSidebarButton && (
          <Toggle pressed={isFilterPanelOpen} onPressedChange={toggleFilterPanel}>
            <FilterIcon />
            show in sidebar
          </Toggle>
        )}
        <FilterBreakdown ents={ents ?? allEntities} />
      </PopoverContent>
    </Popover>
  );
};

export default FiltersPopover;
