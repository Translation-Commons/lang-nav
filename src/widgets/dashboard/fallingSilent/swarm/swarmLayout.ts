import { RiskStatus } from '@entities/language/vitality/VitalityTypes';

import { FadingLanguage } from '../fallingSilentData';
import { getMedianSpeakers } from '../lossSummary';
import { RISK_STATUSES } from '../riskStatus';

export const ROW_HEIGHT = 52;
export const TOP = 6;
const AXIS_HEIGHT = 24;
export const HEIGHT = TOP + ROW_HEIGHT * RISK_STATUSES.length + AXIS_HEIGHT;
const MAX_LOG = 9.2; // just over a billion speakers
export const TICKS = [1, 10, 100, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9];
const BIN_PX = 3;
const STACK_PX = 2.6;
export const DOT_RADIUS = 1.4;
export const HOVER_RADIUS_PX = 6;
export const LABEL_WIDTH = 84;

export const SHORT_LABELS: Record<RiskStatus, string> = {
  [RiskStatus.Safe]: 'Safe',
  [RiskStatus.Vulnerable]: 'Vulnerable',
  [RiskStatus.Definitely]: 'Definitely',
  [RiskStatus.Severely]: 'Severely',
  [RiskStatus.Critically]: 'Critically',
  [RiskStatus.Extinct]: 'Extinct*',
};

export type Dot = { x: number; y: number; index: number };
export type Median = { x: number; y: number; value: number };

export function rowCenter(status: RiskStatus): number {
  return TOP + status * ROW_HEIGHT + ROW_HEIGHT / 2;
}

export function getX(pop: number, labelWidth: number, width: number): number {
  return labelWidth + (Math.log10(Math.max(1, pop)) / MAX_LOG) * (width - 10 - labelWidth);
}

/** Stacks dots that share a column alternately above and below the row's centre line. */
export function layoutSwarm(
  langs: FadingLanguage[],
  labelWidth: number,
  width: number,
): { dots: Dot[]; medians: Median[] } {
  const dots: Dot[] = [];
  const medians: Median[] = [];
  if (width === 0) return { dots, medians };
  const maxOffset = ROW_HEIGHT / 2 - 4;

  for (const status of RISK_STATUSES) {
    const cy = rowCenter(status);
    const members = langs
      .map((l, index) => ({ pop: l.pop, index, status: l.status }))
      .filter((m) => m.status === status && m.pop > 0)
      .sort((a, b) => a.pop - b.pop);
    const stackCounts = new Map<number, number>();
    for (const m of members) {
      const x = Math.round(getX(m.pop, labelWidth, width) / BIN_PX) * BIN_PX;
      const k = stackCounts.get(x) ?? 0;
      stackCounts.set(x, k + 1);
      const offset = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * STACK_PX;
      if (Math.abs(offset) < maxOffset) dots.push({ x, y: cy + offset, index: m.index });
    }
    const median = getMedianSpeakers(langs, status);
    if (median != null) medians.push({ x: getX(median, labelWidth, width), y: cy, value: median });
  }
  return { dots, medians };
}
