import React, { useMemo, useState } from 'react';

import MiniCardList from '@widgets/cardlists/MiniCardList';
import { getViewIcon } from '@widgets/controls/selectors/ViewDisplay';
import DetailsSection from '@widgets/details/ui/DetailsSection';
import { getEntityFullDescendants } from '@widgets/pathnav/getParentsAndDescendants';

import LocalParamsProvider from '@features/params/LocalParamsProvider';
import { View } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';
import InteractiveEntityTable from '@features/table/InteractiveEntityTable';
import TableID from '@features/table/TableID';
import Field from '@features/transforms/fields/Field';
import { BLANK_FILTER_PARAMS } from '@features/transforms/filtering/FilterParams';
import { useSortFunction } from '@features/transforms/sorting/sort';
import TreeListRoot from '@features/treelist/TreeListRoot';

import { EntityType } from '@entities/types/EntityTypes';

import { Tabs, TabsList, TabsTrigger } from '@shared/ui/tabs';

import getLanguageColumns from '../LanguageColumns';
import { LanguageData, LanguageScope } from '../LanguageTypes';
import LanguageDialectsMap from '../relations/LanguageDialectsMap';

import { getLanguageTreeNodes } from './LanguageHierarchy';

const LanguageDetailsDialects: React.FC<{ lang: LanguageData }> = ({ lang }) => {
  const [sectionView, setSectionView] = useState(View.Map);
  const sortFunction = useSortFunction();

  const dialects = useMemo(
    () =>
      getEntityFullDescendants(lang)
        .filter(
          (l) =>
            l.type === EntityType.Language &&
            (l.scope === LanguageScope.Dialect || l.scope === LanguageScope.Language),
        )
        .sort(sortFunction) as LanguageData[],
    [lang, sortFunction],
  );

  return (
    <DetailsSection
      startCollapsed={true}
      score={dialects.length}
      title="Dialects"
      headerOptions={
        <Tabs value={sectionView} onValueChange={setSectionView}>
          <TabsList>
            {Object.values([View.CardList, View.Hierarchy, View.Table, View.Map]).map((v) => (
              <TabsTrigger key={v} value={v} className="cursor-pointer">
                {getViewIcon(v)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      }
    >
      <div className="text-xs">
        These dialects come from ISO or Glottolog. Likely, there are more dialects but we are
        waiting for them to be codified by a recognized authority first.
      </div>
      <div className="text-xs">
        {/* Show inner views with local params to customize this for the language without interfering with explore surface params */}
        <LocalParamsProvider
          overrides={{
            limit: -1,
            entType: EntityType.Language,
            sortBy: Field.Population,
            view: sectionView,

            ...BLANK_FILTER_PARAMS,
            // languageFilter: getFilterEntityID(lang),
            languageScopes: [LanguageScope.Language, LanguageScope.Dialect],
          }}
        >
          {sectionView === View.Map && <LanguageDialectsMap lang={lang} />}
          {sectionView === View.Hierarchy && <TreeList lang={lang} />}
          {sectionView === View.Table && <Table dialects={dialects} />}
          {sectionView === View.CardList && <MiniCardList ents={dialects} />}
        </LocalParamsProvider>
      </div>
    </DetailsSection>
  );
};

function Table({ dialects }: { dialects: LanguageData[] }) {
  const columns = useMemo(() => getLanguageColumns(), []);

  return (
    <LocalParamsProvider overrides={{ limit: 12 }}>
      <InteractiveEntityTable<LanguageData>
        tableID={TableID.Languages}
        ents={dialects}
        columns={columns}
      />
    </LocalParamsProvider>
  );
}

function TreeList({ lang }: { lang: LanguageData }) {
  const { languageSource } = usePageParams();
  const sortFunction = useSortFunction();
  const nodes = useMemo(
    () => getLanguageTreeNodes([lang], languageSource, sortFunction),
    [lang, languageSource, sortFunction],
  );
  return <TreeListRoot rootNodes={nodes} />;
}

export default LanguageDetailsDialects;
