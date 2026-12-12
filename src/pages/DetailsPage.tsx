import React from 'react';

import DataVizParamsProvider from '@features/params/DataVizParamsProvider';

import ContainErrorsAndSuspense from '@shared/containers/ContainErrorsAndSuspense';

const EntityDetailsDrawer = React.lazy(() => import('@widgets/details/ui/EntityDetailsDrawer'));
const LoadingStageDisplay = React.lazy(() => import('@features/data/context/LoadingStageDisplay'));
const ViewDetails = React.lazy(() => import('./dataviews/ViewDetails'));

const DetailsPage: React.FC = () => {
  /* Many data components have more lines of code so they are loaded lazily */
  return (
    <DataVizParamsProvider>
      <ContainErrorsAndSuspense>
        <ViewDetails />
        <LoadingStageDisplay />
      </ContainErrorsAndSuspense>
      <ContainErrorsAndSuspense showProgressBar={false}>
        <EntityDetailsDrawer />
      </ContainErrorsAndSuspense>
    </DataVizParamsProvider>
  );
};

export default DetailsPage;
