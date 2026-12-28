import usePageParams from '@features/params/usePageParams';

import { RiskStatus } from '@entities/language/vitality/VitalityTypes';

// Cool for safe, warming to a hot pink for critically endangered, grey for already extinct.
// Each theme gets its own set so the dots keep their contrast against the land.
const DARK: Record<RiskStatus, string> = {
  [RiskStatus.Safe]: '#3987e5',
  [RiskStatus.Vulnerable]: '#f2c14e',
  [RiskStatus.Definitely]: '#ef8a3c',
  [RiskStatus.Severely]: '#e2553a',
  [RiskStatus.Critically]: '#ff2d55',
  [RiskStatus.Extinct]: '#8a8984',
};

const LIGHT: Record<RiskStatus, string> = {
  [RiskStatus.Safe]: '#1f6fd1',
  [RiskStatus.Vulnerable]: '#c99400',
  [RiskStatus.Definitely]: '#e06a12',
  [RiskStatus.Severely]: '#c93a1f',
  [RiskStatus.Critically]: '#e0003a',
  [RiskStatus.Extinct]: '#6b6a66',
};

export function useStatusColors(): Record<RiskStatus, string> {
  const { pageBrightness } = usePageParams().brightness;
  return pageBrightness === 'dark' ? DARK : LIGHT;
}
