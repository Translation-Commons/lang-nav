import type { LangNavPageName } from '@app/PageRoutes';

import { getNewURLSearchParams } from './getNewURLSearchParams';
import type { PageParams } from './PageParamTypes';

/**
 * Gets a fresh URL -- good for anchor links where you want to clear out existing parameters
 * and to enable people to use extra interactions (like open in new window, copy link URL, etc).
 */
export function getNewURL(page: LangNavPageName, params: Partial<PageParams>): string {
  return `?${getNewURLSearchParams(page, params).toString()}`;
}
