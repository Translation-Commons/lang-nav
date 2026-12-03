import LanguageUse from '@entities/language/usage/LanguageUse';

import enforceExhaustiveSwitch from '@shared/lib/enforceExhaustiveness';

export function getLanguageUseLabel(use: LanguageUse) {
  switch (use) {
    case LanguageUse.Institutional:
      return 'Institutional';
    case LanguageUse.Vernacular:
      return 'Vernacular';
    case LanguageUse.Heritage:
      return 'Heritage';
    case LanguageUse.Liturgical:
      return 'Liturgical';
    case LanguageUse.Archival:
      return 'Archival';
    case LanguageUse.Constructed:
      return 'Constructed';
    default:
      enforceExhaustiveSwitch(use);
  }
}

export function getLanguageUseDescription(use: LanguageUse) {
  switch (use) {
    case LanguageUse.Institutional:
      return 'Used in official or formal contexts.';
    case LanguageUse.Vernacular:
      return 'Used in everyday spoken contexts, particularly among families and friends, but not in formal contexts.';
    case LanguageUse.Heritage:
      return 'Used by communities to maintain a connection with their cultural or ancestral roots, but not in everyday spoken contexts.';
    case LanguageUse.Liturgical:
      return 'Used in religious texts and ceremonies, but not for interpersonal communication.';
    case LanguageUse.Archival:
      return 'A language that was used in the past but preserved primarily in documents rather than used for communication';
    case LanguageUse.Constructed:
      return 'A language that was intentionally created, rather than naturally evolved.';
    default:
      enforceExhaustiveSwitch(use);
  }
}

// Tailwind color classes for language use types
export function getLanguageUseColor(use: LanguageUse) {
  switch (use) {
    case LanguageUse.Institutional:
      return 'color-blue';
    case LanguageUse.Vernacular:
      return 'color-green';
    case LanguageUse.Heritage:
      return 'color-yellow';
    case LanguageUse.Liturgical:
      return 'color-purple';
    case LanguageUse.Archival:
      return 'muted-foreground';
    case LanguageUse.Constructed:
      return 'color-red';
    default:
      enforceExhaustiveSwitch(use);
  }
}
