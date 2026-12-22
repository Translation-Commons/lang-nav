import React from 'react';
import { useSearchParams } from 'react-router-dom';

import { DASHBOARD_DOMAINS } from '@widgets/dashboard/dashboardRegistry';
import DashboardSidebar, { DASHBOARD_PARAM } from '@widgets/dashboard/DashboardSidebar';

import ContainErrorsAndSuspense from '@shared/containers/ContainErrorsAndSuspense';
const EntityDetailsDrawer = React.lazy(() => import('@widgets/details/ui/EntityDetailsDrawer'));

const DigitalPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const domain = DASHBOARD_DOMAINS[0];
  const dashboard =
    domain.dashboards.find((d) => d.id === searchParams.get(DASHBOARD_PARAM)) ??
    domain.dashboards[0];
  const DashboardContent = dashboard.component!;

  return (
    <div className="flex min-h-full flex-col md:flex-row">
      <DashboardSidebar activeId={dashboard.id} />
      <main className="flex w-full min-w-0 flex-col gap-2 px-4 pt-8 text-start text-sm sm:px-8">
        <div className="text-xs text-muted-foreground">
          {domain.title} <span aria-hidden="true">/</span> {dashboard.title}
        </div>
        <ContainErrorsAndSuspense>
          <DashboardContent />
          <EntityDetailsDrawer />
        </ContainErrorsAndSuspense>
      </main>
    </div>
  );
};

export default DigitalPage;
