import { HourglassIcon, LanguagesIcon, LucideIcon, MonitorSmartphoneIcon } from 'lucide-react';

import LangNavPageName from '@pages/LangNavPageName';

import ReportID from '@widgets/reports/ReportID';

import { LEFT_OUT_SECTION_ID } from './digitalReach/sections';
import { SPEAKERS_SECTION_ID } from './fallingSilent/sections';

export type DashboardEntry = {
  id: ReportID;
  title: string;
  description: string;
  sections?: { id: string; title: string }[];
  workInProgress?: boolean;
};

export type DashboardDomain = {
  id: LangNavPageName;
  title: string;
  icon: LucideIcon;
  dashboards: DashboardEntry[];
};

export const DASHBOARD_DOMAINS: DashboardDomain[] = [
  {
    id: LangNavPageName.Digital,
    title: 'Digital Support',
    icon: MonitorSmartphoneIcon,
    dashboards: [
      {
        id: ReportID.DigitalCoverage,
        title: 'Coverage vs reach',
        description:
          'How many languages each tool supports, and how many speakers those languages have.',
        sections: [{ id: LEFT_OUT_SECTION_ID, title: 'Who is left out' }],
      },
      {
        id: ReportID.DigitalScorecard,
        title: 'Scorecard',
        description: 'Searchable table showing language and scores for each technology.',
        sections: [],
      },
    ],
  },
  {
    id: LangNavPageName.Vitality,
    title: 'Endangered Languages',
    icon: HourglassIcon,
    dashboards: [
      {
        id: ReportID.VitalityFadingLights,
        title: 'Falling silent',
        description:
          'Every language as a light on the world map, and which would go out first if nothing is done.',
        sections: [{ id: SPEAKERS_SECTION_ID, title: 'Speakers left' }],
      },
    ],
  },
  {
    id: LangNavPageName.Dashboard,
    title: 'Living Languages',
    icon: LanguagesIcon,
    dashboards: [
      {
        id: ReportID.LivingOverview,
        title: 'Overview',
        description: 'A few languages hold most of the speakers. Most languages are small.',
        workInProgress: true,
      },
      {
        id: ReportID.LivingLanguagesBySpeakers,
        title: 'Languages by speakers',
        description: 'The largest languages as tiles sized by speakers.',
        workInProgress: true,
      },
    ],
  },
];

export function isDashboardAvailable(dashboard: DashboardEntry): boolean {
  return !dashboard.workInProgress;
}

export function findDashboard(
  id: ReportID | undefined,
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
