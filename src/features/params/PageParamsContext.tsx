import { createContext } from 'react';

import LangNavPageName from '@pages/LangNavPageName';

import type { LocalStorageParams } from './LocalStorageParams';
import type { PageParams } from './PageParamTypes';

export type PageParamsContextState = PageParams &
  LocalStorageParams & {
    updatePageParams: (newParams: Partial<PageParams>) => void;
    paramsLevel: 'local' | 'global';
    pageName: LangNavPageName;
  };

export const PageParamsContext = createContext<PageParamsContextState | undefined>(undefined);
