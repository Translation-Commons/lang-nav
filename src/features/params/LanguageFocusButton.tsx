import useAreParamsCurrent from '@widgets/controls/useAreParamsCurrent';

import HoverableInternalLink from '@features/params/HoverableInternalLink';
import { LanguageFocus } from '@features/params/LanguageFocus';
import { PageParams } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';

import { getEndangermentLabel } from '@entities/language/vitality/VitalityStrings';
import { getCoverageLevelName } from '@entities/ui/CLDRCoverageLevels';

import enforceExhaustiveSwitch from '@shared/lib/enforceExhaustiveness';

import { getLanguageScopeLabel } from '@strings/LanguageScopeStrings';
import { getLanguageUseLabel } from '@strings/LanguageUseStrings';

type Props = {
  focus?: LanguageFocus;
  params: Partial<PageParams>;
  side?: 'bottom' | 'right';
};

const LanguageFocusButton = ({ focus, params, side = 'bottom' }: Props) => {
  const { pageName } = usePageParams();
  const getIsActive = useAreParamsCurrent();

  return (
    <HoverableInternalLink
      hoverContent={<Description focus={focus} params={params} />}
      key={focus}
      keepOldParams={false}
      page={pageName}
      params={params}
      side={side}
      size="sm"
      variant={getIsActive(params) ? 'active' : 'outline'}
    >
      {focus ?? 'Custom'}
    </HoverableInternalLink>
  );
};

function getFocusDescription(focus?: LanguageFocus): string {
  if (!focus)
    return 'Using custom display & filter settings for languages to focus on. Click the filter button to customize filters more.';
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

type DescriptionProps = {
  focus?: LanguageFocus;
  params: Partial<PageParams>;
};

function Description({ focus, params }: DescriptionProps) {
  const {
    languageScopes,
    languageSource,
    populationFocus,
    languageUses,
    endangermentFilter,
    cldrCoverage,
  } = params;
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
      {populationFocus != null && (
        <div>
          <strong>Compute population focusing on people</strong>: {populationFocus}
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

export default LanguageFocusButton;
