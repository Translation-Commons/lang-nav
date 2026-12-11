import { ChevronDownIcon } from 'lucide-react';
import React, { useId } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { LangNavPageName } from '@app/PageRoutes';

import { cn } from '@shared/lib/utils';

import { DASHBOARD_DOMAINS, DashboardEntry, isDashboardAvailable } from './dashboardRegistry';

/** Search param holding the selected dashboard's id. */
export const DASHBOARD_PARAM = 'board';

type Props = { activeId?: string };

/** Sticky column on desktop, collapsible menu on phones. */
const DashboardSidebar: React.FC<Props> = ({ activeId }) => {
  return (
    <>
      <aside aria-label="Dashboards" className="hidden w-56 shrink-0 border-r md:block">
        <div className="sticky top-0 max-h-dvh overflow-y-auto px-3 py-8">
          <DashboardNav activeId={activeId} />
        </div>
      </aside>
      <details className="group border-b px-4 py-2 md:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between py-1 text-sm [&::-webkit-details-marker]:hidden">
          Browse dashboards
          <ChevronDownIcon className="size-4 transition-transform group-open:rotate-180" />
        </summary>
        <div className="pt-3 pb-2">
          <DashboardNav activeId={activeId} />
        </div>
      </details>
    </>
  );
};

const DashboardNav: React.FC<Props> = ({ activeId }) => {
  // Rendered twice (desktop and phone), so ids need a unique prefix.
  const idPrefix = useId();
  return (
    <nav className="flex flex-col gap-7">
      {DASHBOARD_DOMAINS.map((domain) => {
        const Icon = domain.icon;
        const headingId = `${idPrefix}-${domain.id}`;
        return (
          <div key={domain.id} role="group" aria-labelledby={headingId}>
            <div
              id={headingId}
              className="flex items-center gap-2 pb-2 pl-3 text-[0.6875rem] tracking-wider text-muted-foreground uppercase"
            >
              <Icon className="size-3.5" aria-hidden="true" />
              {domain.title}
            </div>
            <ul className="flex flex-col">
              {domain.dashboards.map((dashboard) => (
                <li key={dashboard.id}>
                  <DashboardLink dashboard={dashboard} isActive={dashboard.id === activeId} />
                  {dashboard.id === activeId && dashboard.sections && (
                    <ul className="flex flex-col">
                      {dashboard.sections.map((section) => (
                        <li key={section.id}>
                          <SectionLink id={section.id} title={section.title} />
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
};

const DashboardLink: React.FC<{ dashboard: DashboardEntry; isActive: boolean }> = ({
  dashboard,
  isActive,
}) => {
  const [searchParams] = useSearchParams();
  const itemClass =
    'flex items-baseline justify-between gap-2 border-l-2 py-1.5 pr-2 pl-3 text-sm transition-colors';

  if (!isDashboardAvailable(dashboard)) {
    return (
      <span
        className={cn(itemClass, 'cursor-default border-transparent text-muted-foreground/70')}
        aria-disabled="true"
        title={dashboard.description}
      >
        {dashboard.title}
        <span className="text-[0.625rem] tracking-wide uppercase">Soon</span>
      </span>
    );
  }

  const next = new URLSearchParams(searchParams);
  next.set(DASHBOARD_PARAM, dashboard.id);

  return (
    <Link
      to={{ pathname: `/${LangNavPageName.Dashboard}`, search: next.toString() }}
      aria-current={isActive ? 'page' : undefined}
      title={dashboard.description}
      className={cn(
        itemClass,
        'no-underline hover:no-underline',
        isActive
          ? 'border-foreground font-medium text-foreground'
          : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground',
      )}
    >
      {dashboard.title}
    </Link>
  );
};

/** Jumps to a section of the open dashboard. */
const SectionLink: React.FC<{ id: string; title: string }> = ({ id, title }) => (
  <a
    href={`#${id}`}
    onClick={(e) => {
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }}
    className="block py-1 pr-2 pl-6 text-xs text-muted-foreground no-underline hover:text-foreground hover:no-underline"
  >
    {title}
  </a>
);

export default DashboardSidebar;
