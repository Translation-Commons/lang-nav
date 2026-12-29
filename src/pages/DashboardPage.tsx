import React, { useEffect } from 'react';

import { DASHBOARD_DOMAINS } from '@widgets/dashboard/dashboardRegistry';
import DashboardSidebar from '@widgets/dashboard/DashboardSidebar';
import Report from '@widgets/reports/Report';

import LoadingStageDisplay from '@features/data/context/LoadingStageDisplay';
import usePageParams from '@features/params/usePageParams';

import ContainErrorsAndSuspense from '@shared/containers/ContainErrorsAndSuspense';
const EntityDetailsDrawer = React.lazy(() => import('@widgets/details/ui/EntityDetailsDrawer'));

const DashboardPage: React.FC = () => {
  const { reportID, pageName, updatePageParams } = usePageParams();
  const domain = DASHBOARD_DOMAINS.find((d) => d.id === pageName) ?? DASHBOARD_DOMAINS[0];
  const dashboard = domain.dashboards.find((d) => d.id === reportID) ?? domain.dashboards[0];
  useEffect(() => {
    // This effect runs whenever reportID or pageName changes
    if (!domain.dashboards.some((d) => d.id === reportID)) {
      updatePageParams({ reportID: domain.dashboards[0].id });
    }
  }, [reportID, pageName]);

  return (
    <div className="flex min-h-full flex-col md:flex-row">
      <DashboardSidebar />
      <main className="flex w-full min-w-0 flex-col gap-2 px-4 pt-8 text-start text-sm sm:px-8">
        <div className="text-xs text-muted-foreground">
          {domain.title} <span aria-hidden="true">/</span> {dashboard.title}
        </div>
        <ContainErrorsAndSuspense>
          <Report reportID={reportID} />
          <LoadingStageDisplay />
          <EntityDetailsDrawer />
        </ContainErrorsAndSuspense>
      </main>
    </div>
  );
};

export default DashboardPage;
