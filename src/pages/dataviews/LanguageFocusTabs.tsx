import { EllipsisIcon } from 'lucide-react';
import React from 'react';

import useAreParamsCurrent from '@widgets/controls/useAreParamsCurrent';

import InternalLinkButton from '@features/params/InternalLinkButton';
import { getParamsForLanguageFocus, LanguageFocus } from '@features/params/LanguageFocus';
import { PageParams } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';

import { getEndangermentLabel } from '@entities/language/vitality/VitalityStrings';
import { EntityType } from '@entities/types/EntityTypes';
import { getCoverageLevelName } from '@entities/ui/CLDRCoverageLevels';

import enforceExhaustiveSwitch from '@shared/lib/enforceExhaustiveness';
import { partition } from '@shared/lib/setUtils';
import { Button } from '@shared/ui/button';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@shared/ui/hover-card';

import { getLanguageScopeLabel } from '@strings/LanguageScopeStrings';
import { getLanguageUseLabel } from '@strings/LanguageUseStrings';

const ITEM_LIMIT = 4;

const LanguageFocusTabs: React.FC = () => {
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
  const options = Object.values(LanguageFocus).map((focus) => ({
    description: <Description focus={focus} />,
    label: focus,
    urlParams: paramsByFocus[focus],
  }));

  const countShown = options.slice(0, ITEM_LIMIT - 1).some((o) => getIsActive(o.urlParams))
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
      <div className="">Filter presets:</div>
      {visibleOptions.map((focus) => (
        <LanguageFocusButton key={focus} focus={focus} params={paramsByFocus[focus]} />
      ))}
      <HoverCard>
        <HoverCardTrigger delay={100}>
          <Button variant="ghost">
            <EllipsisIcon display="block" />
          </Button>
        </HoverCardTrigger>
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

type LanguageFocusButtonProps = {
  focus: LanguageFocus;
  params: Partial<PageParams>;
  side?: 'bottom' | 'right';
};

const LanguageFocusButton = ({ focus, params, side = 'bottom' }: LanguageFocusButtonProps) => {
  const getIsActive = useAreParamsCurrent();

  return (
    <HoverCard key={focus}>
      <HoverCardTrigger delay={300}>
        <InternalLinkButton
          key={focus}
          params={params}
          variant={getIsActive(params) ? 'active' : 'outline'}
          showWindowIcon={false}
          keepOldParams={false}
        >
          {focus}
        </InternalLinkButton>
      </HoverCardTrigger>
      <HoverCardContent className="w-fit max-w-80" side={side}>
        <Description focus={focus} />
      </HoverCardContent>
    </HoverCard>
  );
};

function getFocusDescription(focus: LanguageFocus): string {
  switch (focus) {
    case LanguageFocus.Everyday:
      return 'Show languages used for everyday communication. These all have native speakers or signers. This does not include macrolanguages, because they are collections of multiple related languages that have larger differences in comprehension in a spoken context.';
    case LanguageFocus.Formal:
      return 'Show languages that people use in school, work, government, and religious contexts. These often have a high rate of literacy and many people may not natively speak them but code switch to these languages to in these environments.';
    case LanguageFocus.DigitizedLanguages:
      return 'Show the languages that are well-supported on Digital platforms, at least they have CLDR support.';
    case LanguageFocus.AtRiskLanguages:
      return 'Show languages that (according to UNESCO) are at risk of falling out of use, particularly when generational transmission is diminished due to factors pushing people to use other languages.';
    case LanguageFocus.AllLanguages:
    case LanguageFocus.AllLanguoids:
    case LanguageFocus.Dialects:
      return '';
    default:
      enforceExhaustiveSwitch(focus);
  }
}

function Description({ focus }: { focus: LanguageFocus }) {
  const urlParams = getParamsForLanguageFocus(focus);
  const {
    languageScopes,
    languageSource,
    populationFocus,
    languageUses,
    endangermentFilter,
    cldrCoverage,
  } = urlParams;
  const description = getFocusDescription(focus);
  return (
    <>
      {description ? <div>{description}</div> : null}
      {languageUses != null && (
        <div>
          <strong>Language Uses</strong>:{' '}
          {languageUses.length ? languageUses.map(getLanguageUseLabel).join(', ') : 'Any'}
        </div>
      )}
      {languageScopes != null && (
        <div>
          <strong>Scope</strong>:{' '}
          {languageScopes.length ? languageScopes.map(getLanguageScopeLabel).join(', ') : 'Any'}
        </div>
      )}
      {languageSource != null && (
        <div>
          <strong>Language List</strong>: {languageSource}
        </div>
      )}
      {populationFocus != null && (
        <div>
          <strong>Compute population focusing on people</strong>: {populationFocus}
        </div>
      )}
      {endangermentFilter != null && (
        <div>
          <strong>Endangerment (UNESCO)</strong>:{' '}
          {endangermentFilter.length
            ? endangermentFilter.map(getEndangermentLabel).join(', ')
            : 'Any'}
        </div>
      )}
      {cldrCoverage != null && (
        <div>
          <strong>CLDR Coverage</strong>:{' '}
          {cldrCoverage.length ? cldrCoverage.map(getCoverageLevelName).join(', ') : 'Any'}
        </div>
      )}
      {focus === LanguageFocus.DigitizedLanguages && (
        <div>
          You also may want to switch the language codes to the BCP-47 format that prefers 2-letter
          language codes (e.g., `en` for English, `fr` for French rather than `eng` and `fra`
          respectively). See the setting in the gear icon at the top right of the page.
        </div>
      )}
    </>
  );
}

export default LanguageFocusTabs;
