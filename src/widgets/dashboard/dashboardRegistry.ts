import { HourglassIcon, LanguagesIcon, LucideIcon, MonitorSmartphoneIcon } from 'lucide-react';
import React from 'react';

import { LEFT_OUT_SECTION_ID } from './digitalReach/sections';
import { SPEAKERS_SECTION_ID } from './fallingSilent/sections';

export type DashboardEntry = {
  id: string;
  title: string;
  description: string;
  /** Missing for planned dashboards, which show as "Soon". */
  component?: React.LazyExoticComponent<React.ComponentType>;
  sections?: { id: string; title: string }[];
};

export type DashboardDomain = {
  id: string;
  title: string;
  icon: LucideIcon;
  dashboards: DashboardEntry[];
};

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
        sections: [{ id: LEFT_OUT_SECTION_ID, title: 'Who is left out' }],
      },
      {
        id: 'scorecard',
        title: 'Scorecard',
        description: 'Searchable table showing language and scores for each technology.',
        component: React.lazy(() => import('./digitalScorecard/DigitalSupportScorecard')),
        sections: [],
      },
    ],
  },
  {
    id: 'endangered-languages',
    title: 'Endangered Languages',
    icon: HourglassIcon,
    dashboards: [
      {
        id: 'falling-silent',
        title: 'Falling silent',
        description:
          'Every language as a light on the world map, and which would go out first if nothing is done.',
        component: React.lazy(() => import('./fallingSilent/FallingSilentDashboard')),
        sections: [{ id: SPEAKERS_SECTION_ID, title: 'Speakers left' }],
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
