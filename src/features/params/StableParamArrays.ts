import { useRef } from 'react';

import type { LanguageScope } from '@entities/language/LanguageTypes';
import type {
  LanguageISOStatus,
  UNESCOEndangerment,
} from '@entities/language/vitality/VitalityTypes';
import type { LanguageModality } from '@entities/language/writing/LanguageModality';
import type { TerritoryScope } from '@entities/territory/TerritoryTypes';
import type { CLDRCoverageLevel } from '@entities/types/CLDRTypes';

import type { PageParams } from './PageParamTypes';

type GetNextParamArrays = (
  instantiatedParams: Partial<PageParams>,
  defaults: PageParams,
) => {
  cldrCoverage: CLDRCoverageLevel[];
  endangermentFilter: UNESCOEndangerment[];
  isoStatus: LanguageISOStatus[];
  modalityFilter: LanguageModality[];
  languageScopes: LanguageScope[];
  territoryScopes: TerritoryScope[];
  pinned: string[];
};

export function useStableParamArrays(): GetNextParamArrays {
  const stableFilterArrays = useRef<
    | Pick<
        PageParams,
        | 'isoStatus'
        | 'modalityFilter'
        | 'languageScopes'
        | 'territoryScopes'
        | 'pinned'
        | 'endangermentFilter'
        | 'cldrCoverage'
      >
    | undefined
  >(undefined);

  function getNextParamArrays(instantiatedParams: Partial<PageParams>, defaults: PageParams) {
    const prev = stableFilterArrays.current;
    const next = {
      endangermentFilter: instantiatedParams.endangermentFilter ?? defaults.endangermentFilter,
      isoStatus: instantiatedParams.isoStatus ?? defaults.isoStatus,
      modalityFilter: instantiatedParams.modalityFilter ?? defaults.modalityFilter,
      languageScopes: instantiatedParams.languageScopes ?? defaults.languageScopes,
      territoryScopes: instantiatedParams.territoryScopes ?? defaults.territoryScopes,
      cldrCoverage: instantiatedParams.cldrCoverage ?? defaults.cldrCoverage,
      pinned: instantiatedParams.pinned ?? defaults.pinned,
    };
    const filterArrays = {
      endangermentFilter: retainIfEqual(next.endangermentFilter, prev?.endangermentFilter),
      isoStatus: retainIfEqual(next.isoStatus, prev?.isoStatus),
      modalityFilter: retainIfEqual(next.modalityFilter, prev?.modalityFilter),
      languageScopes: retainIfEqual(next.languageScopes, prev?.languageScopes),
      territoryScopes: retainIfEqual(next.territoryScopes, prev?.territoryScopes),
      cldrCoverage: retainIfEqual(next.cldrCoverage, prev?.cldrCoverage),
      pinned: retainIfEqual(next.pinned, prev?.pinned),
    };
    stableFilterArrays.current = filterArrays;
    return filterArrays;
  }

  return getNextParamArrays;
}

function retainIfEqual<T>(next: T[], previous: T[] | undefined): T[] {
  return previous &&
    next.length === previous.length &&
    next.every((value, index) => value === previous[index])
    ? previous
    : next;
}
