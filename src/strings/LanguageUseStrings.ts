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
    case LanguageUse.Undetermined:
      return 'Undetermined';
    default:
      enforceExhaustiveSwitch(use);
  }
}

export function getLanguageUseDescription(use: LanguageUse) {
  switch (use) {
    case LanguageUse.Institutional:
      return 'Used in official or formal contexts. It is accepted at the standard variety.';
    case LanguageUse.Vernacular:
      return 'Used in everyday spoken contexts, particularly among families and friends, but rarely in formal contexts. There are L1 speakers and it is self-sustaining.';
    case LanguageUse.Heritage:
      return 'Used by communities to maintain a connection with their cultural or ancestral roots, but not in everyday spoken contexts. There are few or no L1 speakers.';
    case LanguageUse.Liturgical:
      return 'Used in religious texts and ceremonies, not for interpersonal communication.';
    case LanguageUse.Archival:
      return 'A language that was used in the past but preserved primarily in documents rather than used for communication.';
    case LanguageUse.Constructed:
      return 'A language that was created intentionally for artistic or auxiliary purposes.';
    case LanguageUse.Undetermined:
      return 'Usage of the language is undetermined.';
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
      return 'color-orange';
    case LanguageUse.Archival:
      return 'color-red';
    case LanguageUse.Constructed:
      return 'color-purple';
    case LanguageUse.Undetermined:
      return 'secondary';
    default:
      enforceExhaustiveSwitch(use);
  }
}

export function parseLanguageUse(value: string): LanguageUse {
  switch (value) {
    case 'I':
      return LanguageUse.Institutional;
    case 'V':
      return LanguageUse.Vernacular;
    case 'H':
      return LanguageUse.Heritage;
    case 'L':
      return LanguageUse.Liturgical;
    case 'A':
      return LanguageUse.Archival;
    case 'C':
      return LanguageUse.Constructed;
    case 'U':
      return LanguageUse.Undetermined;
    default:
      throw new Error(`Unknown language use: ${value}`);
  }
}

export function getLanguageUseExportKey(use: LanguageUse) {
  switch (use) {
    case LanguageUse.Institutional:
      return 'I';
    case LanguageUse.Vernacular:
      return 'V';
    case LanguageUse.Heritage:
      return 'H';
    case LanguageUse.Liturgical:
      return 'L';
    case LanguageUse.Archival:
      return 'A';
    case LanguageUse.Constructed:
      return 'C';
    case LanguageUse.Undetermined:
      return 'U';
    default:
      enforceExhaustiveSwitch(use);
  }
}
