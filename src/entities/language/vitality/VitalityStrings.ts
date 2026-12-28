import type { LanguageData } from '../LanguageTypes';

import { LanguageISOStatus, RiskStatus, VitalitySource } from './VitalityTypes';

export function getVitalityLabel(lang: LanguageData, source: VitalitySource): string | undefined {
  switch (source) {
    case VitalitySource.UNESCO:
      return getEndangermentLabel(lang.vitality?.unesco);
    case VitalitySource.Glottolog:
      return getEndangermentLabel(lang.vitality?.glottolog);
    case VitalitySource.ISO:
      return getLanguageISOStatusLabel(lang.vitality?.iso);
    case VitalitySource.Metascore:
      return lang.vitality?.meta != null ? lang.vitality.meta.toFixed(1) : '—';
    default:
      return undefined;
  }
}

export function getLanguageISOStatusLabel(vitality: LanguageISOStatus | undefined): string {
  switch (vitality) {
    case LanguageISOStatus.Living:
      return 'Living';
    case LanguageISOStatus.Constructed:
      return 'Constructed';
    case LanguageISOStatus.Historical:
      return 'Historical';
    case LanguageISOStatus.Extinct:
      return 'Extinct';
    case LanguageISOStatus.SpecialCode:
      return 'Special Code';
    default:
      return 'Unknown';
  }
}

export function parseEndangerment(input: string): RiskStatus | undefined {
  switch (input.toLowerCase().replace(' ', '')) {
    case 'safe':
      return RiskStatus.Safe;
    case 'vulnerable':
    case 'w':
    case 'white':
      return RiskStatus.Vulnerable;
    case 'definitelyendangered':
    case 'y':
    case 'yellow':
      return RiskStatus.Definitely;
    case 'severelyendangered':
    case 'o':
    case 'orange':
      return RiskStatus.Severely;
    case 'criticallyendangered':
    case 'r':
    case 'red':
      return RiskStatus.Critically;
    case 'extinct':
    case 'b':
    case 'black':
      return RiskStatus.Extinct;
    default:
      return undefined;
  }
}

export function getEndangermentLabel(endangerment: RiskStatus | undefined): string {
  switch (endangerment) {
    case RiskStatus.Safe:
      return 'Safe';
    case RiskStatus.Vulnerable:
      return 'Vulnerable';
    case RiskStatus.Definitely:
      return 'Definitely Endangered';
    case RiskStatus.Severely:
      return 'Severely Endangered';
    case RiskStatus.Critically:
      return 'Critically Endangered';
    case RiskStatus.Extinct:
      return 'Extinct';
    default:
      return 'Unknown';
  }
}
