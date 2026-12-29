import { EyeIcon, SquareCheckIcon, SquareIcon } from 'lucide-react';
import React from 'react';

import FiltersPopover from '@features/transforms/filtering/FiltersPopover';
import SortPopupCard from '@features/transforms/sorting/SortPopupCard';

import { useDigitalSupportContext } from '@entities/tech/digitalSupport/DigitalSupportContext';

import { Button } from '@shared/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@shared/ui/popover';

const DigitalSupportTableHeader: React.FC = () => {
  const { toggleVisible, visible } = useDigitalSupportContext();

  return (
    <th colSpan={6} className="bg-transparent">
      <div className="h-full w-fit px-1 mx-auto flex flex-row items-center gap-2">
        <div>Language</div>
        <FiltersPopover label="" enableShowInSidebarButton={false} buttonSize="icon-sm" />
        <SortPopupCard showActive={false} buttonSize="icon-sm" />
        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="Toggle language column visibility"
              >
                <EyeIcon />
              </Button>
            }
          />
          <PopoverContent className="flex items-start gap-1">
            <Button variant="ghost" onClick={() => toggleVisible('pop')}>
              {visible.pop ? <SquareCheckIcon /> : <SquareIcon />}
              Show population estimates
            </Button>
            <Button variant="ghost" onClick={() => toggleVisible('literacy')}>
              {visible.literacy ? <SquareCheckIcon /> : <SquareIcon />}
              Show literacy estimates
            </Button>
            <Button variant="ghost" onClick={() => toggleVisible('use')}>
              {visible.use ? <SquareCheckIcon /> : <SquareIcon />}
              Show modern language role
            </Button>
            <Button variant="ghost" onClick={() => toggleVisible('pin')}>
              {visible.pin ? <SquareCheckIcon /> : <SquareIcon />}
              Show row pinning buttons
            </Button>
          </PopoverContent>
        </Popover>
      </div>
    </th>
  );
};

export default DigitalSupportTableHeader;
