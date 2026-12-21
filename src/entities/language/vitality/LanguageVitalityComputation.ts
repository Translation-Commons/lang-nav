import { sumBy } from '@shared/lib/setUtils';

import type { LanguageData } from '../LanguageTypes';

import { RiskStatus, VitalitySource } from './VitalityTypes';

/** Where each risk status falls on the 0-9 vitality scale, where higher is safer. */
export const VITALITY_SCORE_BY_RISK_STATUS: Record<RiskStatus, number> = {
  [RiskStatus.Safe]: 9,
  [RiskStatus.Vulnerable]: 7,
  [RiskStatus.Definitely]: 5,
  [RiskStatus.Severely]: 3,
  [RiskStatus.Critically]: 1,
  [RiskStatus.Extinct]: -1,
};

export function vitalityScoreToRiskStatus(score: number): RiskStatus | undefined {
  return Object.values(RiskStatus)
    .filter((status) => typeof status === 'number')
    .find((status) => VITALITY_SCORE_BY_RISK_STATUS[status] === score);
}

/**
 * Computes the vitality metascore for a language.
 *
 * This functionality used to be more interesting but it has been significantly scaled back because
 * of lack of other usable data sources.
 */
export function getVitalityMetascore(lang: LanguageData): number | undefined {
  const estimates = [VitalitySource.ISO, VitalitySource.UNESCO, VitalitySource.Glottolog]
    .map((source) => getVitalityScore(source, lang))
    .filter((v) => v != null);
  if (estimates.length === 0) return undefined;
  return sumBy(estimates, (v) => v) / estimates.length;
}

export function getVitalityScore(source: VitalitySource, lang: LanguageData): number | undefined {
  const { iso, unesco, glottolog, meta } = lang.vitality ?? {};
  switch (source) {
    case VitalitySource.UNESCO:
      return unesco != null ? VITALITY_SCORE_BY_RISK_STATUS[unesco] : undefined;
    case VitalitySource.ISO:
      return iso;
    case VitalitySource.Glottolog:
      return glottolog != null ? VITALITY_SCORE_BY_RISK_STATUS[glottolog] : undefined;
    case VitalitySource.Metascore:
      return meta;
  }
}
