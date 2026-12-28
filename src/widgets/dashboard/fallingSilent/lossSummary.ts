import { RiskStatus } from '@entities/language/vitality/VitalityTypes';

import { FadingLanguage, Region, REGIONS } from './fallingSilentData';
import { isLost } from './riskStatus';

export type LossSummary = {
  total: number;
  remaining: number;
  lost: number;
  speakersLost: number;
  /** Speakers of every language here, lost or not. */
  speakersTotal: number;
  /** Families whose every rated language is lost, largest first. */
  familiesGone: { name: string; size: number }[];
  isolatesGone: number;
  /** Share of each region's languages that are lost, highest first. */
  regions: { region: Region; lost: number; total: number }[];
};

export function getLossSummary(langs: FadingLanguage[], threshold: number): LossSummary {
  const families = new Map<string, { size: number; lost: number }>();
  const regions = new Map<Region, { lost: number; total: number }>();
  let lost = 0;
  let speakersLost = 0;
  let speakersTotal = 0;
  let isolatesGone = 0;

  for (const l of langs) {
    const gone = isLost(l.status, threshold);
    speakersTotal += l.pop;
    if (gone) {
      lost++;
      speakersLost += l.pop;
      if (l.family == null) isolatesGone++;
    }
    if (l.family != null) {
      const f = families.get(l.family) ?? { size: 0, lost: 0 };
      f.size++;
      if (gone) f.lost++;
      families.set(l.family, f);
    }
    if (l.region) {
      const r = regions.get(l.region) ?? { lost: 0, total: 0 };
      r.total++;
      if (gone) r.lost++;
      regions.set(l.region, r);
    }
  }

  return {
    total: langs.length,
    remaining: langs.length - lost,
    lost,
    speakersLost,
    speakersTotal,
    familiesGone: [...families]
      .filter(([, f]) => f.lost === f.size)
      .map(([name, f]) => ({ name, size: f.size }))
      .sort((a, b) => b.size - a.size || a.name.localeCompare(b.name)),
    isolatesGone,
    regions: REGIONS.filter((r) => regions.has(r))
      .map((region) => ({ region, ...regions.get(region)! }))
      .sort((a, b) => b.lost / b.total - a.lost / a.total),
  };
}

export function getStatusCounts(langs: FadingLanguage[]): Record<RiskStatus, number> {
  const counts = [0, 0, 0, 0, 0, 0] as Record<RiskStatus, number>;
  for (const l of langs) counts[l.status]++;
  return counts;
}

/** Median speakers among languages with a known count, by status. */
export function getMedianSpeakers(langs: FadingLanguage[], status: RiskStatus): number | undefined {
  const pops = langs
    .filter((l) => l.status === status && l.pop > 0)
    .map((l) => l.pop)
    .sort((a, b) => a - b);
  if (pops.length === 0) return undefined;
  const mid = pops.length >> 1;
  return pops.length % 2 ? pops[mid] : (pops[mid - 1] + pops[mid]) / 2;
}
