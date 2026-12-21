import { UNESCOEndangerment } from '@entities/language/vitality/VitalityTypes';

/** Glottolog's endangerment ratings, from safest to already extinct. */
export enum RiskStatus {
  Safe = 0,
  Vulnerable = 1,
  Definitely = 2,
  Severely = 3,
  Critically = 4,
  Extinct = 5,
}

export const RISK_STATUSES: RiskStatus[] = [
  RiskStatus.Safe,
  RiskStatus.Vulnerable,
  RiskStatus.Definitely,
  RiskStatus.Severely,
  RiskStatus.Critically,
  RiskStatus.Extinct,
];

export const RISK_STATUS_LABELS: Record<RiskStatus, string> = {
  [RiskStatus.Safe]: 'Safe',
  [RiskStatus.Vulnerable]: 'Vulnerable',
  [RiskStatus.Definitely]: 'Definitely endangered',
  [RiskStatus.Severely]: 'Severely endangered',
  [RiskStatus.Critically]: 'Critically endangered',
  [RiskStatus.Extinct]: 'Extinct (per Glottolog)',
};

export function toRiskStatus(endangerment: UNESCOEndangerment | undefined): RiskStatus | undefined {
  switch (endangerment) {
    case UNESCOEndangerment.Safe:
      return RiskStatus.Safe;
    case UNESCOEndangerment.Vulnerable:
      return RiskStatus.Vulnerable;
    case UNESCOEndangerment.DefinitelyEndangered:
      return RiskStatus.Definitely;
    case UNESCOEndangerment.SeverelyEndangered:
      return RiskStatus.Severely;
    case UNESCOEndangerment.CriticallyEndangered:
      return RiskStatus.Critically;
    case UNESCOEndangerment.Extinct:
      return RiskStatus.Extinct;
    default:
      return undefined;
  }
}

/** Languages rated at or above the threshold are lost. Today nothing is. */
export const TODAY = 6;

export type LossStage = {
  threshold: number;
  /** Short name on the timeline. */
  label: string;
  /** Who these languages are, in UNESCO's plain terms. */
  detail: string;
};

/** The order languages would fall silent if nothing changes: the most fragile first. */
export const LOSS_STAGES: LossStage[] = [
  {
    threshold: TODAY,
    label: 'Today',
    detail: 'Every light is still on: each of these languages is still spoken by someone.',
  },
  {
    threshold: RiskStatus.Critically,
    label: 'The last elders',
    detail:
      'Critically endangered languages go first. Their youngest speakers are grandparents, who use them rarely.',
  },
  {
    threshold: RiskStatus.Severely,
    label: 'Grandparents only',
    detail:
      'Next, severely endangered languages: grandparents speak them, but parents no longer pass them on.',
  },
  {
    threshold: RiskStatus.Definitely,
    label: 'Children stop learning',
    detail: 'Then definitely endangered languages, which children no longer learn at home.',
  },
  {
    threshold: RiskStatus.Vulnerable,
    label: 'Home use only',
    detail:
      'Finally, vulnerable languages: most children still speak them, but only in some places, such as at home.',
  },
];

/** Once any scenario is chosen, languages Glottolog already lists as extinct count as lost too. */
export function isLost(status: RiskStatus, threshold: number): boolean {
  return status >= threshold;
}
