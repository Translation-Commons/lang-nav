import React from 'react';

import { View } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';

import ContainErrorsAndSuspense from '@shared/containers/ContainErrorsAndSuspense';

const CardList = React.lazy(() => import('@widgets/cardlists/CardList'));
const ViewMap = React.lazy(() => import('./ViewMap'));
const ViewReports = React.lazy(() => import('./ViewReports'));
const ViewFamilyTree = React.lazy(() => import('./ViewFamilyTree'));
const ViewChart = React.lazy(() => import('./ViewChart'));
const ViewTable = React.lazy(() => import('./ViewTable'));
const ViewCompare = React.lazy(() => import('./ViewCompare'));

function DataViews() {
  const { view } = usePageParams();

  return (
    <ContainErrorsAndSuspense>
      <SpecificDataView view={view} />
    </ContainErrorsAndSuspense>
  );
}

function SpecificDataView({ view }: { view: View }) {
  switch (view) {
    case View.CardList:
      return <CardList />;
    case View.Hierarchy:
      return <ViewFamilyTree />;
    case View.Table:
      return <ViewTable />;
    case View.Compare:
      return <ViewCompare />;
    case View.Reports:
      return <ViewReports />;
    case View.Map:
      return <ViewMap />;
    case View.Chart:
      return <ViewChart />;
  }
}

export default DataViews;
