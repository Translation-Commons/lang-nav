import { HourglassIcon, LanguagesIcon, LucideIcon, MonitorSmartphoneIcon } from 'lucide-react';
import React from 'react';

export type DashboardEntry = {
  /** Selected with /dashboard?board=<id> */
  id: string;
  title: string;
  description: string;
  /** Missing for planned dashboards, which show as "Soon". */
  component?: React.LazyExoticComponent<React.ComponentType>;
  /** Sections the sidebar can jump to; `id` is the element id on the page. */
  sections?: { id: string; title: string }[];
};

export type DashboardDomain = {
  id: string;
  title: string;
  icon: LucideIcon;
  dashboards: DashboardEntry[];
};

/** Domains and their dashboards, in sidebar order. */
export const DASHBOARD_DOMAINS: DashboardDomain[] = [
  {
    id: 'digital-support',
    title: 'Digital Support',
    icon: MonitorSmartphoneIcon,
    dashboards: [
      {
        id: 'coverage-vs-reach',
        title: 'Coverage vs reach',
        description:
          'How many languages each tool supports, and how many speakers those languages have.',
        component: React.lazy(() => import('./digitalReach/DigitalReachStory')),
        sections: [{ id: 'who-is-left-out', title: 'Who is left out' }],
      },
    ],
  },
  {
    id: 'living-languages',
    title: 'Living Languages',
    icon: LanguagesIcon,
    dashboards: [
      {
        id: 'living-overview',
        title: 'Overview',
        description: 'A few languages hold most of the speakers. Most languages are small.',
      },
      {
        id: 'languages-by-speakers',
        title: 'Languages by speakers',
        description: 'The largest languages as tiles sized by speakers.',
      },
    ],
  },
  {
    id: 'endangered-languages',
    title: 'Endangered Languages',
    icon: HourglassIcon,
    dashboards: [
      {
        id: 'fading-lights',
        title: 'Fading lights',
        description: 'Every rated language on the world map, colored by endangerment status.',
      },
    ],
  },
];

export function isDashboardAvailable(dashboard: DashboardEntry): boolean {
  return dashboard.component != null;
}

export function findDashboard(
  id: string | undefined,
): { domain: DashboardDomain; dashboard: DashboardEntry } | undefined {
  for (const domain of DASHBOARD_DOMAINS) {
    const dashboard = domain.dashboards.find((d) => d.id === id);
    if (dashboard) return { domain, dashboard };
  }
  return undefined;
}

export function getDefaultDashboard(): DashboardEntry | undefined {
  return DASHBOARD_DOMAINS.flatMap((d) => d.dashboards).find(isDashboardAvailable);
}
