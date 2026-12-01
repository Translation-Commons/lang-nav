import { SquareCheckIcon, SquareIcon, SquareMinusIcon } from 'lucide-react';
import React from 'react';


import ColorGradientSelector from '@features/transforms/coloring/ColorGradientSelector';
import FiltersPopover from '@features/transforms/filtering/FiltersPopover';
import SortPopupCard from '@features/transforms/sorting/SortPopupCard';

import { Button } from '@shared/ui/button';
import { Card, CardContent, CardHeader } from '@shared/ui/card';
import EnumDropdown from '@shared/ui/EnumDropdown';
import { Separator } from '@shared/ui/separator';

import DigitalSupportCellIcon from './DigitalSupportCellIcon';
import { CellDesign, useDigitalSupportContext } from './DigitalSupportContext';
import { AllDigitalSupportCategories, AllDigitalSupportTiers } from './DigitalSupportTypes';

const DigitalSupportOptions: React.FC = () => {
  const {
    openTiers,
    setOpenTiers,
    openCats,
    setOpenCats,
    showValues,
    setShowValues,
    cellDesign,
    setCellDesign,
    includeAI,
    setIncludeAI,
  } = useDigitalSupportContext();

  return (
    <Card className="h-fit">
      <CardHeader>Options</CardHeader>
      <CardContent className="flex flex-col gap-1 items-start max-w-60">
        <FiltersPopover label="Language filters" enableShowInSidebarButton={false} />
        <SortPopupCard showActive={false} />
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
          {openTiers.length === AllDigitalSupportTiers.length
            ? 'All tiers expanded'
            : openTiers.length === 0
              ? 'All tiers collapsed'
              : 'Some tiers expanded'}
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

          {openCats.length === AllDigitalSupportCategories.length
            ? 'All categories expanded'
            : openCats.length === 0
              ? 'All categories collapsed'
              : 'Some categories expanded'}
        </Button>
        <Button variant="ghost" onClick={() => setShowValues((prev) => !prev)}>
          {showValues ? <SquareCheckIcon /> : <SquareIcon />}
          {showValues ? 'Showing numbers' : 'Hiding numbers'}
        </Button>
        <Button variant="ghost" onClick={() => setIncludeAI((prev) => !prev)}>
          {includeAI ? <SquareCheckIcon /> : <SquareIcon />}
          {includeAI ? 'Including AI' : 'Excluding AI'}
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
