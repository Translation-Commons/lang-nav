import { EllipsisIcon } from 'lucide-react';
import React, { useMemo } from 'react';

import useAreParamsCurrent from '@widgets/controls/useAreParamsCurrent';

import { getParamsForLanguageFocus, LanguageFocus } from '@features/params/LanguageFocus';
import { PageParams } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';

import { EntityType } from '@entities/types/EntityTypes';

import { partition } from '@shared/lib/setUtils';
import { Button } from '@shared/ui/button';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@shared/ui/hover-card';

import LanguageFocusButton from './LanguageFocusButton';
import { getDefaultParams } from './Profiles';

const ITEM_LIMIT = 5;

type Props = {
  label?: string;
};

const LanguageFocusTabs: React.FC<Props> = ({ label = 'Filter presets:' }) => {
  const params = usePageParams();
  const { entType } = params;
  const getIsActive = useAreParamsCurrent();

  const paramsByFocus = Object.values(LanguageFocus).reduce(
    (acc, focus) => {
      acc[focus] = getParamsForLanguageFocus(focus);
      return acc;
    },
    {} as Record<LanguageFocus, Partial<PageParams>>,
  );
  const activeFocus = Object.entries(paramsByFocus).find(([, params]) =>
    getIsActive(params),
  )?.[0] as LanguageFocus | undefined;

  // Compute the current focus if it is not one of the predefined focuses
  const customFocusParams = useMemo(() => {
    if (activeFocus) return undefined;
    const defaults = getDefaultParams(
      params.pageName,
      params.entType,
      params.view,
      params.profile,
      params.populationFocus,
      params.colorBy,
    );

    return Object.keys(defaults).reduce((customParams, paramKey) => {
      const typedKey = paramKey as keyof PageParams;
      if (params[typedKey]?.toString() !== defaults[typedKey]?.toString()) {
        return { ...customParams, [typedKey]: params[typedKey] };
      }
      return customParams;
    }, {} as Partial<PageParams>);
  }, [activeFocus, params]);

  if (![EntityType.Language, EntityType.Locale].includes(entType)) return;

  const countShown = Object.values(LanguageFocus)
    .slice(0, ITEM_LIMIT - 1)
    .some((focus) => activeFocus === focus)
    ? ITEM_LIMIT
    : ITEM_LIMIT - 1;
  const [visibleOptions, hiddenOptions] = partition(
    Object.values(LanguageFocus),
    (focus) =>
      activeFocus === focus ||
      (Object.values(LanguageFocus).findIndex((v) => v === focus) ?? 10) < countShown,
  );

  return (
    <div className="flex flex-row gap-2 items-center text-xs ml-4">
      <div>{label}</div>
      {visibleOptions.map((focus) => (
        <LanguageFocusButton key={focus} focus={focus} params={paramsByFocus[focus]} />
      ))}
      {customFocusParams != null && (
        <LanguageFocusButton focus={undefined /* custom */} params={customFocusParams} />
      )}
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
