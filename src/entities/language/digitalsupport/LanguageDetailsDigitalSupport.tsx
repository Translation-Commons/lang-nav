import React, { useMemo } from 'react';

import { LangNavPageName } from '@app/PageRoutes';

import DetailsSection from '@widgets/details/ui/DetailsSection';

import HoverableEntityName from '@features/layers/hovercard/HoverableEntityName';
import InternalLink from '@features/params/InternalLink';
import Field from '@features/transforms/fields/Field';
import useFilters from '@features/transforms/filtering/useFilters';
import { useSortFunction } from '@features/transforms/sorting/sort';

import { getDigitalSupportFactorDescription } from '@entities/tech/digitalSupport/DigitalSupportFactorDescription';
import DigitalSupportFactorExplanation from '@entities/tech/digitalSupport/DigitalSupportFactorExplanation';
import DigitalSupportFactorSource, {
  getDigitalSupportFactorSource,
} from '@entities/tech/digitalSupport/DigitalSupportFactorSource';
import { DigitalSupportCategoryIcon } from '@entities/tech/digitalSupport/DigitalSupportIcons';
import { DigitalSupportFactor } from '@entities/tech/digitalSupport/DigitalSupportTypes';
import { getDigitalSupportFactorStatus } from '@entities/tech/digitalSupport/getDigitalSupportFactorStatus';
import {
  DigitalSupportCategoryScore,
  getDigitalSupportScorecard,
} from '@entities/tech/digitalSupport/getDigitalSupportScorecard';

import ContextIcon from '@shared/ui/ContextIcon';
import { Tabs, TabsList, TabsTrigger } from '@shared/ui/tabs';

import {
  DIGITAL_SUPPORT_SECTION_TITLE,
  getDigitalSupportCategoryLabel,
  getDigitalSupportFactorLabel,
  getDigitalSupportTierLabel,
} from '@strings/DigitalSupportStrings';

import type { LanguageData } from '../LanguageTypes';

import DigitalSupportScoreRow from './DigitalSupportScoreRow';
import DigitalSupportStatusIcon from './DigitalSupportStatusIcon';

type Props = { lang: LanguageData; startCollapsed?: boolean };

type SectionView = 'support' | 'locales';

const LanguageDetailsDigitalSupport: React.FC<Props> = ({ lang, startCollapsed = true }) => {
  const [sectionView, setSectionView] = React.useState<SectionView>('support');

  return (
    <DetailsSection
      startCollapsed={startCollapsed}
      title={DIGITAL_SUPPORT_SECTION_TITLE}
      headerOptions={
        <div className="flex items-center gap-1">
          <ContextIcon>
            Scores range from 0 to 100, measured as on the{' '}
            <InternalLink page={LangNavPageName.Digital} className="underline">
              Digital Support Scorecard
            </InternalLink>
            . AI products are shown but not counted in group scores.
          </ContextIcon>
          <Tabs value={sectionView} onValueChange={setSectionView}>
            <TabsList>
              {['support', 'locales'].map((v) => (
                <TabsTrigger key={v} value={v} className="cursor-pointer">
                  {v === 'support' ? 'Support' : 'Locales'}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      }
    >
      {sectionView === 'locales' && <Locales lang={lang} />}
      {sectionView === 'support' && <DigitalSupportScorecardBreakdown lang={lang} />}
    </DetailsSection>
  );
};

const DigitalSupportScorecardBreakdown: React.FC<Props> = ({ lang }) => {
  const scorecard = useMemo(() => getDigitalSupportScorecard(lang), [lang]);

  return (
    <ul className="@container divide-y divide-border">
      {scorecard.map(({ tier, score, categories }) => (
        <DigitalSupportScoreRow
          key={tier}
          title={getDigitalSupportTierLabel(tier)}
          score={score}
          defaultExpanded={true}
        >
          <ul className="pb-2 pl-6">
            {categories.map((category) => (
              <CategoryRow key={category.cat} lang={lang} category={category} />
            ))}
          </ul>
        </DigitalSupportScoreRow>
      ))}
    </ul>
  );
};

const CategoryRow: React.FC<{ lang: LanguageData; category: DigitalSupportCategoryScore }> = ({
  lang,
  category: { cat, score, isCountedInTier, factors },
}) => (
  <DigitalSupportScoreRow
    icon={<DigitalSupportCategoryIcon cat={cat} />}
    title={getDigitalSupportCategoryLabel(cat)}
    label={isCountedInTier ? undefined : 'Not in group score'}
    score={score}
  >
    <ul className="pb-1 pl-6">
      {factors.map(({ factor, score }) => (
        <FactorRow key={factor} lang={lang} factor={factor} score={score} />
      ))}
    </ul>
  </DigitalSupportScoreRow>
);

type FactorProps = { lang: LanguageData; factor: DigitalSupportFactor };

const FactorRow: React.FC<FactorProps & { score: number }> = ({ lang, factor, score }) => {
  const { status, label } = getDigitalSupportFactorStatus(lang, factor);

  return (
    <DigitalSupportScoreRow
      icon={status != null ? <DigitalSupportStatusIcon status={status} /> : null}
      title={getDigitalSupportFactorLabel(factor)}
      label={label}
      score={score}
    >
      <FactorDetails lang={lang} factor={factor} />
    </DigitalSupportScoreRow>
  );
};

/** What the factor measures, the evidence behind this language's score, and where it comes from */
const FactorDetails: React.FC<FactorProps> = ({ lang, factor }) => {
  const description = getDigitalSupportFactorDescription(factor);
  const source = getDigitalSupportFactorSource(factor);

  return (
    <div className="flex flex-col gap-2 pb-3 pl-14 pr-2">
      {description && <p className="text-muted-foreground">{description}</p>}
      <div>
        <DigitalSupportFactorExplanation ent={lang} factor={factor} />
      </div>
      {source && (
        <div className="text-muted-foreground">
          {source.startsWith('http') && 'Source: '}
          <DigitalSupportFactorSource factor={factor} />
        </div>
      )}
    </div>
  );
};

function Locales({ lang }: { lang: LanguageData }) {
  const sortFunction = useSortFunction();
  const filterByScope = useFilters()[Field.TerritoryScope];
  const locales = useMemo(
    () => (lang.locales ?? []).filter(filterByScope).sort(sortFunction),
    [lang.locales, filterByScope, sortFunction],
  );

  return (
    <div className="@container text-xs">
      {/* 3x3 grid with max height and scrollable */}
      <div className="grid grid-cols-3 gap-3 p-2.5 max-h-64 overflow-y-auto">
        {locales.map((locale) => (
          <div key={locale.ID}>
            {/* to match the design doc */}
            <code>{locale.codeDisplay}</code>{' '}
            <HoverableEntityName ent={locale} labelSource="locale without language" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default LanguageDetailsDigitalSupport;
