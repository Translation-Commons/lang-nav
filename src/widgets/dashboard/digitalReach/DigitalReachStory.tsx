import React, { useMemo } from 'react';

import LoadingStageDisplay from '@features/data/context/LoadingStageDisplay';
import LocalParamsProvider from '@features/params/LocalParamsProvider';
import { PageParams } from '@features/params/PageParamTypes';
import FiltersPopover from '@features/transforms/filtering/FiltersPopover';

import { LanguageScope } from '@entities/language/LanguageTypes';
import { EntityType } from '@entities/types/EntityTypes';

import LeftOut from './leftOut/LeftOut';
import ScrollStory from './story/ScrollStory';
import { getLeadRow } from './story/storySteps';
import StoryClosing from './StoryClosing';
import { getUnsupportedSummary } from './unsupportedSummary';
import { useCoverageStoryData } from './useCoverageStoryData';

const EntityDetailsDrawer = React.lazy(() => import('@widgets/details/ui/EntityDetailsDrawer'));

/** Languages and macrolanguages only, whatever the URL says; other filters carry over. */
const COVERAGE_PARAMS: Partial<PageParams> = {
  entType: EntityType.Language,
  languageScopes: [LanguageScope.Macrolanguage, LanguageScope.Language],
};

const DigitalReachStory: React.FC = () => (
  <>
    <LocalParamsProvider overrides={COVERAGE_PARAMS}>
      <CoverageStory />
    </LocalParamsProvider>
    {/* Outside the local params, so closing it clears the page's selection. */}
    <EntityDetailsDrawer />
  </>
);

const CoverageStory: React.FC = () => {
  const { data, coverageLanguages, isLoading } = useCoverageStoryData();
  const unsupported = useMemo(() => getUnsupportedSummary(data), [data]);
  const filtersPopover = (
    <FiltersPopover
      label="Language filters"
      enableShowInSidebarButton={false}
      ents={coverageLanguages}
    />
  );

  if (data.languages.length === 0) {
    if (isLoading) return <LoadingStageDisplay />;
    return (
      <div className="flex flex-col items-start gap-4 py-12">
        <p className="text-base text-muted-foreground">No languages match these filters.</p>
        {filtersPopover}
      </div>
    );
  }

  return (
    <article className="flex flex-col gap-20 pb-20">
      <h1 className="sr-only">Coverage vs reach</h1>
      <ScrollStory
        data={data}
        lead={getLeadRow(data)}
        unsupported={unsupported}
        filtersPopover={filtersPopover}
      />
      <LeftOut data={data} />
      <StoryClosing />
    </article>
  );
};

export default DigitalReachStory;
