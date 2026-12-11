import React, { useCallback, useMemo, useState } from 'react';

import HoverCardProvider from '@features/layers/hovercard/HoverCardProvider';

import { PageParamsContext, PageParamsContextState } from './PageParamsContext';
import { PageParams } from './PageParamTypes';
import { useStableParamArrays } from './StableParamArrays';
import usePageParams from './usePageParams';

/**
 * Creates a provider of params that inherits from the global params but can differ
 *
 * They do not persist after a page refresh or in the URL
 */
const LocalParamsProvider: React.FC<{
  children: React.ReactNode;
  overrides?: Partial<PageParams>;
}> = ({ children, overrides }) => {
  const globalParams = usePageParams();
  const [localParams, setLocalParams] = useState<Partial<PageParams>>({});
  const getNextParamArrays = useStableParamArrays();

  // Instead of mutating the global page's parameters, have mutations in this context just override a local layer
  const updateLocalParams = useCallback(
    (newParams: Partial<PageParams>) => {
      setLocalParams((prev) => {
        const nextParams = { ...prev, ...newParams };
        Object.entries(nextParams).forEach(([key, value]) => {
          if (value === undefined) {
            delete nextParams[key as keyof PageParams];
          }
        });
        return nextParams;
      });
      if (newParams.entID) {
        // Keep the global entID in sync so that entity name links can update the details panel
        globalParams.updatePageParams({ entID: newParams.entID });
      }
    },
    [setLocalParams],
  );

  const providerValue: PageParamsContextState = useMemo(() => {
    const paramArrays = getNextParamArrays(
      { ...globalParams, ...overrides },
      { ...globalParams, ...overrides, ...localParams },
    );

    return {
      ...globalParams,
      ...overrides,
      ...localParams,
      ...paramArrays, // Include stable param arrays so it doesn't recreate arrays unnecessarily
      updatePageParams: updateLocalParams,
      paramsLevel: 'local',
    };
  }, [globalParams, updateLocalParams, localParams, overrides]);

  return (
    <PageParamsContext.Provider value={providerValue}>
      {/* Need to provide a new hovercard that will use the local params */}
      <HoverCardProvider>{children}</HoverCardProvider>
    </PageParamsContext.Provider>
  );
};

export default LocalParamsProvider;
