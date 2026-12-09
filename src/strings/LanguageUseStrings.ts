import LanguageUse from '@entities/language/usage/LanguageUse';

import enforceExhaustiveSwitch from '@shared/lib/enforceExhaustiveness';

export function getLanguageUseLabel(use: LanguageUse) {
  switch (use) {
    case LanguageUse.Standard:
      return 'Standard';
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
    case LanguageUse.Standard:
      return 'An established language of general formal communication, routinely used in government, professional settings, and higher education.';
    case LanguageUse.Institutional:
      return 'A community language with established use in formal institutions, but for which another language generally fulfills higher-level administrative, professional, or educational functions..';
    case LanguageUse.Vernacular:
      return 'An established language of everyday community communication, sustained through native speakers or community transmission, with limited institutional usage.';
    case LanguageUse.Heritage:
      return 'A language maintained or reclaimed through cultural identity, education, and revitalization, but no longer sustained through widespread everyday communication.';
    case LanguageUse.Liturgical:
      return 'A language maintained primarily through active religious, ritual, or sacred textual practices.';
    case LanguageUse.Archival:
      return 'A language preserved primarily through historical records, documentation, and scholarship, without an established contemporary communicative or cultural practice.';
    case LanguageUse.Constructed:
      return 'A deliberately created language whose contemporary use is primarily driven by auxiliary, artistic, or experimental purposes.';
    case LanguageUse.Undetermined:
      return 'Usage of the language is undetermined.';
    default:
      enforceExhaustiveSwitch(use);
  }
}

// Tailwind color classes for language use types
export function getLanguageUseColor(use: LanguageUse) {
  if (use == null) return getLanguageUseColor(LanguageUse.Undetermined);

  switch (use) {
    case LanguageUse.Standard:
      return 'color-blue';
    case LanguageUse.Institutional:
      return 'color-green';
    case LanguageUse.Vernacular:
      return 'color-yellow';
    case LanguageUse.Heritage:
      return 'color-orange';
    case LanguageUse.Liturgical:
      return 'color-red';
    case LanguageUse.Archival:
      return 'muted-secondary';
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
    case 'S':
      return LanguageUse.Standard;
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
    case LanguageUse.Standard:
      return 'S';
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
