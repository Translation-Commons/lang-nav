import LangNavPageName from '@pages/LangNavPageName';

import { getNewURLSearchParams } from './getNewURLSearchParams';
import type { PageParams } from './PageParamTypes';

export function getDataPageURL(params: Partial<PageParams>): string {
  const query = getNewURLSearchParams(LangNavPageName.Explore, params).toString();
  return '/' + LangNavPageName.Explore + (query ? '?' + query : '');
}
