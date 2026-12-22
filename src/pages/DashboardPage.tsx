import React, { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

import {
  findDashboard,
  getDefaultDashboard,
  isDashboardAvailable,
} from '@widgets/dashboard/dashboardRegistry';
import DashboardSidebar, { DASHBOARD_PARAM } from '@widgets/dashboard/DashboardSidebar';

import ContainErrorsAndSuspense from '@shared/containers/ContainErrorsAndSuspense';
const EntityDetailsDrawer = React.lazy(() => import('@widgets/details/ui/EntityDetailsDrawer'));

// Uses ?board= instead of a nested path: data loaders fetch relative URLs that break when nested.
const DashboardPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = findDashboard(searchParams.get(DASHBOARD_PARAM) ?? undefined);
  const found =
    requested && isDashboardAvailable(requested.dashboard)
      ? requested
      : findDashboard(getDefaultDashboard()?.id);

  const shownId = found?.dashboard.id;
  const requestedId = searchParams.get(DASHBOARD_PARAM);
  useEffect(() => {
    if (!shownId || requestedId === shownId) return;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set(DASHBOARD_PARAM, shownId);
        return next;
      },
      { replace: true },
    );
  }, [shownId, requestedId, setSearchParams]);

  if (!found) return null;
  const { domain, dashboard } = found;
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

export default DashboardPage;
