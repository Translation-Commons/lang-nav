import { useMemo } from 'react';

import LangNavPageName from '@pages/LangNavPageName';

import { getEntityFullDescendants } from '@widgets/pathnav/getParentsAndDescendants';

import HoverableEntityName from '@features/layers/hovercard/HoverableEntityName';
import EntityMap from '@features/map/maplibre/MapLibreEntityMap';
import InternalLinkButton from '@features/params/InternalLinkButton';
import { View } from '@features/params/PageParamTypes';
import { getFilterEntityID } from '@features/transforms/filtering/FilterEntityID';
import { useSortFunction } from '@features/transforms/sorting/sort';

import { EntityType } from '@entities/types/EntityTypes';

import { partition } from '@shared/lib/setUtils';
import CommaSeparated from '@shared/ui/CommaSeparated';

import { LanguageData, LanguageScope } from '../LanguageTypes';

type Props = {
  lang: LanguageData;
};
function LanguageDialectsMap({ lang }: Props) {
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

  const [dialectsWithCoords, dialectsWithoutCoords] = partition(
    [lang, ...dialects],
    (d) => d.latitude != null && d.longitude != null,
  );
  return (
    <div className="flex flex-col gap-2">
      <div>
        This map shows the center of the dialect. It does not capture every location that the
        dialect is used.{' '}
        <InternalLinkButton
          page={LangNavPageName.Explore}
          params={{
            view: View.Map,
            languageFilter: getFilterEntityID(lang),
            languageScopes: [LanguageScope.Dialect, LanguageScope.Language],
          }}
          variant="secondary"
        >
          See the full map in the explore panel
        </InternalLinkButton>
      </div>
      <EntityMap entities={dialectsWithCoords} maxWidth={1000} />
      {dialectsWithoutCoords.length > 0 && (
        <div>
          Dialects without coordinates:{' '}
          <CommaSeparated>
            {dialectsWithoutCoords.map((d) => (
              <HoverableEntityName ent={d} key={d.ID} />
            ))}
          </CommaSeparated>
        </div>
      )}
    </div>
  );
}

export default LanguageDialectsMap;
