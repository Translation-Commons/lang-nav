import { describe, expect, it } from 'vitest';

import ReportID from '@widgets/reports/ReportID';

import {
  DASHBOARD_DOMAINS,
  findDashboard,
  getDefaultDashboard,
  isDashboardAvailable,
} from '../dashboardRegistry';

describe('dashboardRegistry', () => {
  it('has unique dashboard ids across all domains', () => {
    const ids = DASHBOARD_DOMAINS.flatMap((d) => d.dashboards.map((b) => b.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('finds a dashboard with its domain', () => {
    const found = findDashboard(ReportID.DigitalCoverage);
    expect(found?.domain.id).toBe('digital-support');
    expect(found && isDashboardAvailable(found.dashboard)).toBe(true);
  });

  it('returns undefined for unknown ids', () => {
    expect(findDashboard(undefined)).toBeUndefined();
  });

  it('defaults to the first built dashboard', () => {
    const fallback = getDefaultDashboard();
    expect(fallback && isDashboardAvailable(fallback)).toBe(true);
  });
});
