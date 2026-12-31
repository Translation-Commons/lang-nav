import React from 'react';

import Field from '@features/transforms/fields/Field';

import {
  CellDesign,
  useDigitalSupportContext,
} from '@entities/tech/digitalSupport/DigitalSupportContext';
import DigitalSupportFactorButtons from '@entities/tech/digitalSupport/DigitalSupportFactorButtons';
import { getDigitalSupportFactorDescription } from '@entities/tech/digitalSupport/DigitalSupportFactorDescription';
import DigitalSupportFactorSource from '@entities/tech/digitalSupport/DigitalSupportFactorSource';
import { DigitalSupportFactorIcon } from '@entities/tech/digitalSupport/DigitalSupportIcons';
import {
  AllDigitalSupportTiers,
  DigitalSupportCategory,
  DigitalSupportCategoryFactors,
  DigitalSupportColumn,
  DigitalSupportTier,
  DigitalSupportTierCategories,
  isCategoryAI,
} from '@entities/tech/digitalSupport/DigitalSupportTypes';

import { sumBy } from '@shared/lib/setUtils';
import { cn } from '@shared/lib/utils';
import { Button } from '@shared/ui/button';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@shared/ui/hover-card';

import {
  getDigitalSupportCategoryLabel,
  getDigitalSupportCategoryShortLabel,
  getDigitalSupportFactorLabel,
} from '@strings/DigitalSupportStrings';

import { getColumnWidth } from './DigitalSupportTableBody';
import DigitalSupportTableDemographicHeadCell from './DigitalSupportTableHeadLangCol';
import DigitalSupportTableHeadLanguageOptions from './DigitalSupportTableHeadLanguageOptions';

const getFactorCount = (cat: DigitalSupportCategory) => {
  return DigitalSupportCategoryFactors[cat].length || 1;
};

const DigitalSupportTableHeader: React.FC = () => {
  const { openTiers, toggleTier, visibleColumns, visible } = useDigitalSupportContext();

  return (
    <thead className="sticky top-0 z-10">
      <tr>
        <th colSpan={6} className="bg-transparent" />
        {AllDigitalSupportTiers.map((tier) => (
          <TierHeader key={tier} tier={tier} />
        ))}
      </tr>
      <tr>
        <DigitalSupportTableHeadLanguageOptions />
        {AllDigitalSupportTiers.flatMap((tier) => [
          <th key={`${tier}-cat-head`} className="text-sm font-medium text-nowrap bg-background">
            <div
              className={cn(
                'transition-all truncate duration-1000',
                openTiers.includes(tier) ? 'w-0' : 'w-30',
              )}
            >
              <Button variant="ghost" onClick={() => toggleTier(tier)}>
                All {DigitalSupportTierCategories[tier].length} categories
              </Button>
            </div>
          </th>,
          ...DigitalSupportTierCategories[tier].map((cat) => (
            <CategoryHeader key={cat} tier={tier} cat={cat} />
          )),
        ])}
      </tr>
      <tr className="border-b-2">
        <DigitalSupportTableDemographicHeadCell field={Field.Code} label="Code" visible={true} />
        <DigitalSupportTableDemographicHeadCell field={Field.Name} label="Name" visible={true} />
        <th className="bg-background hover:bg-accent">
          <div
            className={cn(
              'transition-all truncate',
              visible.pin ? 'max-w-20 mx-1' : 'max-w-0 mx-0',
            )}
          >
            Pinned
          </div>
        </th>
        <DigitalSupportTableDemographicHeadCell
          field={Field.Population}
          label="Pop."
          visible={visible.pop}
        />
        <DigitalSupportTableDemographicHeadCell
          field={Field.Literacy}
          label="Lit."
          visible={visible.literacy}
        />
        <DigitalSupportTableDemographicHeadCell
          field={Field.LanguageUse}
          label="Role"
          visible={visible.use}
        />
        {visibleColumns.map((column, index) => (
          <FactorHeader key={index} {...column} />
        ))}
      </tr>
    </thead>
  );
};

const TierHeader: React.FC<{
  tier: DigitalSupportTier;
}> = ({ tier }) => {
  const { toggleTier } = useDigitalSupportContext();

  const colSpan =
    sumBy(DigitalSupportTierCategories[tier], getFactorCount) +
    DigitalSupportTierCategories[tier].length +
    1;
  return (
    <th colSpan={colSpan} className="border-l-2 bg-background">
      <div className="mx-1 flex items-center flex-row gap-1 border-t-2">
        <Button
          variant="ghost"
          onClick={() => toggleTier(tier)}
          className="w-full font-bold text-md"
        >
          {DigitalSupportTier[tier]}
        </Button>
      </div>
    </th>
  );
};

const CategoryHeader: React.FC<{
  tier: DigitalSupportTier;
  cat: DigitalSupportCategory;
}> = ({ tier, cat }) => {
  const { openTiers, openCats, toggleCat, visible } = useDigitalSupportContext();
  const tierIsOpen = openTiers.includes(tier) && (!isCategoryAI(cat) || visible.ai);
  const isExpanded = tierIsOpen && openCats.includes(cat);

  return (
    <th
      colSpan={getFactorCount(cat) + 1}
      className={cn('font-medium bg-background transition-px', tierIsOpen ? 'px-1' : 'px-0')}
    >
      <div
        className={cn(
          'w-full border-t-2 text-xs flex flex-row items-center transition-all duration-1000 @container mx-auto',
          tierIsOpen ? 'max-w-40' : 'max-w-0 truncate',
        )}
      >
        <HoverCard>
          <HoverCardTrigger
            delay={100}
            closeDelay={10}
            render={
              <Button
                className="w-full"
                onClick={() => toggleCat(cat)}
                variant="ghost"
                aria-label={getDigitalSupportCategoryLabel(cat) + ', click to toggle category'}
              >
                <div className="overflow text-[8px] text-wrap">
                  {tierIsOpen && isExpanded
                    ? getDigitalSupportCategoryLabel(cat)
                    : getDigitalSupportCategoryShortLabel(cat)}
                </div>
              </Button>
            }
          />
          <HoverCardContent className="w-fit">
            <strong>{getDigitalSupportCategoryLabel(cat)}</strong>
            <div>Click to {isExpanded ? 'hide' : 'show'} factors in the category</div>
          </HoverCardContent>
        </HoverCard>
      </div>
    </th>
  );
};

const FactorHeader: React.FC<DigitalSupportColumn> = ({ tier, cat, factor, showData }) => {
  const { openTiers, toggleCat, visible, cellDesign } = useDigitalSupportContext();
  const tierIsOpen = openTiers.includes(tier);

  let ariaLabel = '';
  let label = <></>;
  let hoverContent = <></>;

  if (cat == null) return <th></th>;
  else if (factor == null) {
    const factorCount = getFactorCount(cat);
    ariaLabel = `Click to show all ${getDigitalSupportCategoryLabel(cat)} factors`;
    label = (
      <>
        {visible.numbers && cellDesign != CellDesign.Pie && factorCount > 1 && 'All '}
        {factorCount}
        {cellDesign != CellDesign.Pie && (factorCount > 1 ? ' factors' : ' factor')}
      </>
    );
    hoverContent = (
      <div className="flex flex-col gap-2">
        <strong>{getDigitalSupportCategoryLabel(cat)}</strong>
        Has {getFactorCount(cat)} contributing factors.
        <Button variant="secondary" onClick={() => toggleCat(cat)}>
          Show all factors
        </Button>
      </div>
    );
  } else {
    ariaLabel = getDigitalSupportFactorLabel(factor);
    label = <DigitalSupportFactorIcon factor={factor} />;
    hoverContent = (
      <div className="flex flex-col gap-2">
        <strong>{getDigitalSupportFactorLabel(factor)}</strong>
        {getDigitalSupportFactorDescription(factor)}
        <DigitalSupportFactorButtons factor={factor} />
        <div>
          Source: <DigitalSupportFactorSource factor={factor} />
        </div>
      </div>
    );
  }

  return (
    <HoverCard>
      <HoverCardTrigger
        aria-label={ariaLabel}
        title="" // Already covered by the hover card content
        delay={100}
        closeDelay={10}
        render={
          <th className="hover:bg-accent">
            <div
              className={cn(
                'text-xs font-medium truncate transition-all duration-1000 justify-items-center mx-auto',
                getColumnWidth(cellDesign, visible.numbers, showData, cat, factor),
                tierIsOpen ? 'max-h-8' : 'max-h-0',
              )}
              title={
                factor == null
                  ? `Click to show all ${getFactorCount(cat)} factors`
                  : getDigitalSupportFactorLabel(factor)
              }
            >
              {label}
            </div>
          </th>
        }
      />
      <HoverCardContent className="w-fit max-w-60">{hoverContent}</HoverCardContent>
    </HoverCard>
  );
};

export default DigitalSupportTableHeader;
