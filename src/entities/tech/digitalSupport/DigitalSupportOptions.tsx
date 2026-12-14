import { ChevronDownIcon, SquareCheckIcon, SquareIcon, SquareMinusIcon } from 'lucide-react';
import React from 'react';

import ColorGradientSelector from '@features/transforms/coloring/ColorGradientSelector';
import FiltersPopover from '@features/transforms/filtering/FiltersPopover';
import SortPopupCard from '@features/transforms/sorting/SortPopupCard';

import { cn } from '@shared/lib/utils';
import { Button } from '@shared/ui/button';
import { Card, CardContent, CardHeader } from '@shared/ui/card';
import EnumDropdown from '@shared/ui/EnumDropdown';
import { Separator } from '@shared/ui/separator';

import DigitalSupportCellIcon from './DigitalSupportCellIcon';
import { CellDesign, useDigitalSupportContext } from './DigitalSupportContext';
import { AllDigitalSupportCategories, AllDigitalSupportTiers } from './DigitalSupportTypes';

const DigitalSupportOptions: React.FC = () => {
  const [showOptions, setShowOptions] = React.useState(true);

  const {
    openTiers,
    setOpenTiers,
    openCats,
    setOpenCats,
    cellDesign,
    setCellDesign,
    visible,
    toggleVisible,
  } = useDigitalSupportContext();

  return (
    <Card className={cn('h-fit min-h-30', showOptions ? 'max-w-60' : 'max-w-10')}>
      <CardHeader className="items-start justify-start">
        <Button
          onClick={() => setShowOptions((prev) => !prev)}
          className={cn(
            'text-sm transition-all duration-300 left-0',
            !showOptions
              ? 'rotate-[-90deg] translate-x-[-40px] translate-y-[30px]'
              : 'justify-between',
          )}
          variant="ghost"
        >
          Options <ChevronDownIcon />
        </Button>
      </CardHeader>
      <CardContent
        className={cn(
          'flex flex-col gap-1 items-start max-w-60 truncate transition-[max-height]',
          showOptions ? 'max-h-120' : 'max-h-0',
        )}
      >
        <FiltersPopover label="Language filters" enableShowInSidebarButton={false} />
        <SortPopupCard showActive={false} />
        <Button variant="ghost" onClick={() => toggleVisible('ai')}>
          {visible.ai ? <SquareCheckIcon /> : <SquareIcon />}
          Include AI products
        </Button>
        <Button
          variant="ghost"
          onClick={() =>
            setOpenTiers((prev) =>
              prev.length === AllDigitalSupportTiers.length ? [] : AllDigitalSupportTiers,
            )
          }
        >
          {openTiers.length === AllDigitalSupportTiers.length ? (
            <SquareCheckIcon />
          ) : openTiers.length === 0 ? (
            <SquareIcon />
          ) : (
            <SquareMinusIcon />
          )}
          Expand all tiers
        </Button>
        <Button
          variant="ghost"
          onClick={() =>
            setOpenCats((prev) =>
              prev.length === AllDigitalSupportCategories.length ? [] : AllDigitalSupportCategories,
            )
          }
          disabled={openTiers.length === 0}
        >
          {openCats.length === AllDigitalSupportCategories.length ? (
            <SquareCheckIcon />
          ) : openCats.length === 0 ? (
            <SquareIcon />
          ) : (
            <SquareMinusIcon />
          )}
          Expand all categories
        </Button>
        <Button variant="ghost" onClick={() => toggleVisible('numbers')}>
          {visible.numbers ? <SquareCheckIcon /> : <SquareIcon />}
          Show numbers
        </Button>
        <Button variant="ghost" onClick={() => toggleVisible('pop')}>
          {visible.pop ? <SquareCheckIcon /> : <SquareIcon />}
          Show population est.
        </Button>
        <Button variant="ghost" onClick={() => toggleVisible('literacy')}>
          {visible.literacy ? <SquareCheckIcon /> : <SquareIcon />}
          Show literacy est.
        </Button>
        <Button variant="ghost" onClick={() => toggleVisible('use')}>
          {visible.use ? <SquareCheckIcon /> : <SquareIcon />}
          Show language use
        </Button>
        <Separator />
        <div className="flex items-center gap-2">
          Icons:
          <EnumDropdown
            value={cellDesign}
            options={Object.values(CellDesign)}
            onChange={setCellDesign}
          />
        </div>
        <div className="flex items-center gap-2">
          Colors:
          <ColorGradientSelector />
        </div>
        <div>Every value is given a score between 0 and 100.</div>
        {[0, 25, 50, 75, 100].map((value) => (
          <div key={value} className="flex items-center gap-2">
            <div className="w-12 text-right">{value}</div>
            <DigitalSupportCellIcon score={value} />
          </div>
        ))}
        <div>Hover over the icons in the table to see a breakdown of the data.</div>
      </CardContent>
    </Card>
  );
};

export default DigitalSupportOptions;
