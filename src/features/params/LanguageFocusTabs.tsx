import { EllipsisIcon } from 'lucide-react';
import React from 'react';

import useAreParamsCurrent from '@widgets/controls/useAreParamsCurrent';

import { getParamsForLanguageFocus, LanguageFocus } from '@features/params/LanguageFocus';
import { PageParams } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';

import { EntityType } from '@entities/types/EntityTypes';

import { partition } from '@shared/lib/setUtils';
import { Button } from '@shared/ui/button';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@shared/ui/hover-card';

import LanguageFocusButton from './LanguageFocusButton';

const ITEM_LIMIT = 4;

type Props = {
  label?: string;
};

const LanguageFocusTabs: React.FC<Props> = ({ label = 'Filter presets:' }) => {
  const { entType } = usePageParams();
  const getIsActive = useAreParamsCurrent();

  if (![EntityType.Language, EntityType.Locale].includes(entType)) return;

  const paramsByFocus = Object.values(LanguageFocus).reduce(
    (acc, focus) => {
      acc[focus] = getParamsForLanguageFocus(focus);
      return acc;
    },
    {} as Record<LanguageFocus, Partial<PageParams>>,
  );

  const countShown = Object.values(LanguageFocus)
    .slice(0, ITEM_LIMIT - 1)
    .some((focus) => getIsActive(paramsByFocus[focus]))
    ? ITEM_LIMIT
    : ITEM_LIMIT - 1;
  const [visibleOptions, hiddenOptions] = partition(
    Object.values(LanguageFocus),
    (focus) =>
      getIsActive(paramsByFocus[focus]) ||
      (Object.values(LanguageFocus).findIndex((v) => v === focus) ?? 10) < countShown,
  );

  return (
    <div className="flex flex-row gap-2 items-center text-xs ml-4">
      <div>{label}</div>
      {visibleOptions.map((focus) => (
        <LanguageFocusButton key={focus} focus={focus} params={paramsByFocus[focus]} />
      ))}
      <HoverCard>
        <HoverCardTrigger
          delay={100}
          render={
            <Button variant="ghost">
              <EllipsisIcon display="block" />
            </Button>
          }
        />
        <HoverCardContent className="w-fit">
          <div className="flex flex-col gap-1 items-start">
            <div>other presets...</div>
            {hiddenOptions.map((focus) => (
              <LanguageFocusButton
                key={focus}
                focus={focus}
                params={paramsByFocus[focus]}
                side="right"
              />
            ))}
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  );
};

export default LanguageFocusTabs;
