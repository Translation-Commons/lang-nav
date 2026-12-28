import React from 'react';

import {
  findDashboard,
  getDefaultDashboard,
  isDashboardAvailable,
} from '@widgets/dashboard/dashboardRegistry';
import DashboardSidebar from '@widgets/dashboard/DashboardSidebar';
import Report from '@widgets/reports/Report';

import usePageParams from '@features/params/usePageParams';

import ContainErrorsAndSuspense from '@shared/containers/ContainErrorsAndSuspense';
const EntityDetailsDrawer = React.lazy(() => import('@widgets/details/ui/EntityDetailsDrawer'));

// Uses ?reportID= instead of a nested path: data loaders fetch relative URLs that break when nested.
const DashboardPage: React.FC = () => {
  const { reportID } = usePageParams();
  const requested = findDashboard(reportID);
  const found =
    requested && isDashboardAvailable(requested.dashboard)
      ? requested
      : findDashboard(getDefaultDashboard()?.id);

  if (!found) return null;
  const { domain, dashboard } = found;

  return (
    <div className="flex min-h-full flex-col md:flex-row">
      <DashboardSidebar />
      <main className="flex w-full min-w-0 flex-col gap-2 px-4 pt-8 text-start text-sm sm:px-8">
        <div className="text-xs text-muted-foreground">
          {domain.title} <span aria-hidden="true">/</span> {dashboard.title}
        </div>
        <ContainErrorsAndSuspense>
          <Report reportID={reportID} />
          <EntityDetailsDrawer />
        </ContainErrorsAndSuspense>
      </main>
    </div>
  );
};

export default DashboardPage;
