import LangNavPageName from '@pages/LangNavPageName';

import { stringifyColumnVisibilityBinaries } from '@features/table/useColumnVisibility';
import Field from '@features/transforms/fields/Field';
import { SortBehavior } from '@features/transforms/sorting/SortTypes';

import { VITALITY_SCORE_BY_RISK_STATUS } from '@entities/language/vitality/LanguageVitalityComputation';
import type { RiskStatus } from '@entities/language/vitality/VitalityTypes';
import { EntityType } from '@entities/types/EntityTypes';
import PopulationFocus from '@entities/types/PopulationFocus';

import { PageParamKey, PageParams, View } from './PageParamTypes';
import { getDefaultParams, ProfileType } from './Profiles';

/**
 * This is used to make the next version of the page parameters in the URL.
 */

function buildNextURLSearchParams(
  newParams: Partial<PageParams>,
  next: URLSearchParams,
): URLSearchParams {
  // Convert newParams to array for iterate
  Object.entries(newParams).forEach(([key, value]) => {
    if (key === PageParamKey.limit) {
      // Handle as number
      const valueAsNumber = parseInt(value as string);
      if (valueAsNumber > 1e6 || valueAsNumber < 0) {
        next.set(key, '-1');
      } else if (isNaN(valueAsNumber) || valueAsNumber < 1) {
        next.set(key, '0');
      } else {
        next.set(key, valueAsNumber.toString());
      }
    } else if (key === PageParamKey.page) {
      // Handle as number
      const valueAsNumber = parseInt(value as string);
      if (isNaN(valueAsNumber) || valueAsNumber < 1) {
        next.set(key, '0');
      } else {
        next.set(key, valueAsNumber.toString());
      }
    } else if (key === PageParamKey.populationMin) {
      // Handle as number
      const valueAsNumber = parseInt(value as string);
      if (isNaN(valueAsNumber) || valueAsNumber < 0) {
        next.set(key, '-1'); // -1 allows for undefined populationMin
      } else {
        next.set(key, valueAsNumber.toString());
      }
    } else if (key === PageParamKey.populationMax) {
      // Handle as number
      const valueAsNumber = parseInt(value as string);
      if (isNaN(valueAsNumber) || valueAsNumber < 0) {
        next.delete(key);
      } else {
        next.set(key, valueAsNumber.toString());
      }
    } else if (key === PageParamKey.columns) {
      const valueTyped = value as Record<number, bigint>;
      if (Object.keys(valueTyped).length === 0) {
        next.delete(key);
      } else {
        next.set(key, stringifyColumnVisibilityBinaries(valueTyped));
      }
    } else if (Array.isArray(value)) {
      // Handle as array
      if (value.length === 0) {
        next.set(key, '[]'); // To differentiate empty array from an undefined array
      } else if (key === PageParamKey.endangermentFilter) {
        // Written as vitality scores so links from before RiskStatus was renumbered still work
        next.set(
          key,
          (value as RiskStatus[]).map((s) => VITALITY_SCORE_BY_RISK_STATUS[s]).join(','),
        );
      } else {
        next.set(key, value.join(','));
      }
    } else if (value == null || value == '') {
      // Handle as string
      next.delete(key);
    } else {
      next.set(key, value.toString());
    }
  });
  return next;
}

function clearDefaultParams(pageName: LangNavPageName, next: URLSearchParams): URLSearchParams {
  const defaults = getDefaultParams(
    pageName,
    next.get('entType') as EntityType,
    next.get('view') as View,
    next.get('profile') as ProfileType,
    next.get('populationFocus') as PopulationFocus,
    next.get('colorBy') as Field,
    // next.has('reportID') ? (Number(next.get('reportID')) as ReportID) : undefined,
  );

  Array.from(next.entries()).forEach(([key, value]) => {
    const defaultValue = defaults[key as PageParamKey];

    // Don't remove view or profile because they change on defaults
    if (key === 'entType' && value !== EntityType.Language) return;
    if (key === 'view') return;
    if (key === 'profile' && value !== ProfileType.LanguageEthusiast) return;
    if (key === 'populationFocus' && value !== PopulationFocus.Overall) return;
    if (key === 'colorBy' && value !== Field.None) return;

    // If the default is the empty array you can remove it
    if (value === '[]' && Array.isArray(defaultValue) && defaultValue.length === 0) {
      next.delete(key);
      return;
    }
    if (value === defaults[key as PageParamKey]?.toString()) {
      next.delete(key);
    }
  });

  return next;
}

function clearContextDependentParams(
  pageName: LangNavPageName,
  newParams: Partial<PageParams>,
  next: URLSearchParams,
  prev?: URLSearchParams,
): URLSearchParams {
  const prevDefault = getDefaultParams(
    pageName,
    prev?.get('entType') as EntityType,
    prev?.get('view') as View,
    prev?.get('profile') as ProfileType,
    prev?.get('populationFocus') as PopulationFocus,
    prev?.get('colorBy') as Field,
    // prev?.get('reportID') as ReportID | undefined,
  );

  if (newParams.view !== undefined && newParams.view !== prevDefault.view) {
    if (newParams.limit == null) next.delete('limit');
    if (newParams.page == null) next.delete('page');
    if (newParams.colorBy == null) next.delete('colorBy');
    if (newParams.cmpID == null) next.delete('cmpID');
    if (newParams.chartY == null) next.delete('chartY');
    if (newParams.chartX == null) next.delete('chartX');
  }

  if (newParams.entType !== undefined && newParams.entType !== prevDefault.entType) {
    next.delete('pinned');
    if (newParams.reportID == null) next.delete('reportID');
    if (newParams.page == null) next.delete('page');
    const oldSearchString = prev?.get('searchString');
    if (oldSearchString) {
      next.delete('searchString');
      if (prevDefault.entType === EntityType.Language) {
        next.set('languageFilter', oldSearchString);
      } else if (prevDefault.entType === EntityType.Territory) {
        next.set('territoryFilter', oldSearchString);
      } else if (prevDefault.entType === EntityType.WritingSystem) {
        next.set('writingSystemFilter', oldSearchString);
      }
    }
    if (newParams.cmpID == null) next.delete('cmpID');
    if (newParams.chartY == null) next.delete('chartY');
    if (newParams.chartX == null) next.delete('chartX');
  }

  // When user changes primary sortBy, promote old sortBy to secondarySortBy (tie-breaker).
  // Do not overwrite if user explicitly set secondarySortBy in this update (e.g. to None).
  const prevSortBy = prev?.get(PageParamKey.sortBy) ?? prevDefault.sortBy;
  if (newParams.sortBy != null && prevSortBy && newParams.sortBy !== prevSortBy) {
    // Promote the previous primary sortBy to secondarySortBy if the user hasn't explicitly set it.
    if (newParams.secondarySortBy == null) next.set(PageParamKey.secondarySortBy, prevSortBy);

    // Move the current sort direction to the secondary one and reset the sort direction to normal
    if (newParams.secondarySortBehavior == null)
      next.set(
        PageParamKey.secondarySortBehavior,
        prev?.get(PageParamKey.sortBehavior) ?? SortBehavior.Normal.toString(),
      );
    if (newParams.sortBehavior == null)
      next.set(PageParamKey.sortBehavior, SortBehavior.Normal.toString());
  }

  return next;
}

export function getNewURLSearchParams(
  pageName: LangNavPageName,
  newParams: Partial<PageParams>,
  prev?: URLSearchParams,
): URLSearchParams {
  let next = new URLSearchParams(prev);
  next = buildNextURLSearchParams(newParams, next);
  next = clearContextDependentParams(pageName, newParams, next, prev);
  next = clearDefaultParams(pageName, next);
  return next;
}
