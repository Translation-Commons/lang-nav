import React, { useCallback, useMemo } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';

import LangNavPageName from '@pages/LangNavPageName';

import { LanguageCodeFormat } from '@entities/language/LanguageTypes';

import { getCodeFormatFromLanguageSource } from '@strings/LanguageCodeFormatStrings';

import { getNewURLSearchParams } from './getNewURLSearchParams';
import { getParamsFromURL } from './getParamsFromURL';
import useLocalStorageParams from './LocalStorageParams';
import { PageParamsContext, type PageParamsContextState } from './PageParamsContext';
import type { PageParams } from './PageParamTypes';
import { getDefaultParams } from './Profiles';
import { useStableParamArrays } from './StableParamArrays';

/** Provides persistent parameters that are saved to the URL */
const PageParamsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [urlPageParams, setURLPageParams] = useSearchParams({});
  const localStorageParams = useLocalStorageParams();
  const getNextParamArrays = useStableParamArrays();
  const location = useLocation();
  const pathName = location.pathname.split('/')[1];
  // Allow old URLs that use 'data' as the path segment for the Data page
  const pageName = pathName === 'data' ? LangNavPageName.Explore : (pathName as LangNavPageName);

  const updatePageParams = useCallback(
    (newParams: Partial<PageParams>) => {
      setURLPageParams((prev) => getNewURLSearchParams(pageName, newParams, prev));
    },
    [setURLPageParams, pageName],
  );

  const providerValue: PageParamsContextState = useMemo(() => {
    const instantiatedParams = getParamsFromURL(urlPageParams);

    const defaults = getDefaultParams(
      pageName,
      instantiatedParams.entType,
      instantiatedParams.view,
      instantiatedParams.profile,
      instantiatedParams.populationFocus,
      instantiatedParams.colorBy,
      // instantiatedParams.reportID,
    );

    Object.keys(instantiatedParams).forEach((key) => {
      const typedKey = key as keyof PageParams;
      if (instantiatedParams[typedKey] == null) delete instantiatedParams[typedKey];
    });
    const paramArrays = getNextParamArrays(instantiatedParams, defaults);

    const languageCodeFormat =
      localStorageParams.languageCodeFormat == LanguageCodeFormat.Unset
        ? getCodeFormatFromLanguageSource(
            instantiatedParams.languageSource ?? defaults.languageSource,
          )
        : localStorageParams.languageCodeFormat;

    return {
      ...defaults,
      ...instantiatedParams,
      ...paramArrays,
      ...localStorageParams,
      updatePageParams,
      languageCodeFormat,
      paramsLevel: 'global',
      pageName,
    };
  }, [urlPageParams, updatePageParams, localStorageParams, pageName]);

  return <PageParamsContext.Provider value={providerValue}>{children}</PageParamsContext.Provider>;
};

export default PageParamsProvider;
