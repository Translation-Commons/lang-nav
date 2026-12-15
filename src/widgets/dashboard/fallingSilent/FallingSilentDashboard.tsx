import React, { useMemo, useState } from 'react';

import type { DotHover as MapHover } from '@features/map/maplibre/dotmap/WorldDotMap';
import LocalParamsProvider from '@features/params/LocalParamsProvider';
import { PageParams } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';
import FiltersPopover from '@features/transforms/filtering/FiltersPopover';

import { LanguageScope } from '@entities/language/LanguageTypes';
import { EntityType } from '@entities/types/EntityTypes';

import FallingSilentFooter from './FallingSilentFooter';
import LanguageTooltip from './LanguageTooltip';
import LossMapCard from './LossMapCard';
import { getLossSummary } from './lossSummary';
import { TODAY } from './riskStatus';
import SpeakersSection from './SpeakersSection';
import { useFadingLanguages } from './useFadingLanguages';
import { useStatusColors } from './useStatusColors';

const EntityDetailsDrawer = React.lazy(() => import('@widgets/details/ui/EntityDetailsDrawer'));

/** Individual languages only, whatever the URL says; other filters carry over. */
const FALLING_SILENT_PARAMS: Partial<PageParams> = {
  entType: EntityType.Language,
  languageScopes: [LanguageScope.Language],
};

const FallingSilentDashboard: React.FC = () => (
  <>
    <LocalParamsProvider overrides={FALLING_SILENT_PARAMS}>
      <FallingSilent />
    </LocalParamsProvider>
    {/* Outside the local params, so closing it clears the page's selection. */}
    <EntityDetailsDrawer />
  </>
);

const FallingSilent: React.FC = () => {
  const { langs, ratedLanguages, isLoading } = useFadingLanguages();
  const { updatePageParams } = usePageParams();
  const colors = useStatusColors();
  const [threshold, setThreshold] = useState(TODAY);
  const [mapHover, setMapHover] = useState<MapHover | null>(null);

  const summary = useMemo(() => getLossSummary(langs, threshold), [langs, threshold]);
  const select = (index: number) => updatePageParams({ entID: langs[index].lang.ID });

  const filtersPopover = (
    <FiltersPopover
      label="Language filters"
      enableShowInSidebarButton={false}
      ents={ratedLanguages}
    />
  );

  if (langs.length === 0) {
    if (isLoading) {
      return <p className="py-12 text-base text-muted-foreground">Loading languages…</p>;
    }
    return (
      <div className="flex flex-col items-start gap-4 py-12">
        <p className="text-base text-muted-foreground">No rated languages match these filters.</p>
        {filtersPopover}
      </div>
    );
  }
  const hovered = mapHover ? langs[mapHover.index] : undefined;

  return (
    <article className="flex w-full flex-col gap-4 pb-20">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="flex max-w-3xl flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">Falling silent</h1>
          <p className="text-sm/relaxed">
            Every light on this map is a language, shining where its speakers live. Each one holds
            stories, songs, names for plants and places, and knowledge found nowhere else. Many are
            now spoken only by a few elders. When the last speaker is gone, the language is lost and
            its light goes out forever.
          </p>
          <p className="text-sm text-muted-foreground">
            Press play to watch which lights go out first if nothing is done to save them.
          </p>
        </div>
        {filtersPopover}
      </header>

      <LossMapCard
        langs={langs}
        threshold={threshold}
        onThresholdChange={setThreshold}
        summary={summary}
        colors={colors}
        highlightIndex={hovered ? mapHover!.index : undefined}
        onHover={setMapHover}
        onSelect={select}
      />

      <SpeakersSection langs={langs} threshold={threshold} colors={colors} />

      <FallingSilentFooter shown={langs.length} rated={ratedLanguages.length} />

      {hovered && mapHover && (
        <LanguageTooltip lang={hovered} clientX={mapHover.clientX} clientY={mapHover.clientY} />
      )}
    </article>
  );
};

export default FallingSilentDashboard;
