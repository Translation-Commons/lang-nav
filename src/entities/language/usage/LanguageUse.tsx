import { getNumericEnumValues } from '@shared/lib/enumUtils';

enum LanguageUse {
  Standard = 7, // Used in official or formal contexts
  Institutional = 6, // Officially supported and frequently used, but not necessarily the primary language
  Vernacular = 5, // Used in everyday spoken contexts, particularly among families and friends
  Heritage = 4, // Used by communities to maintain a connection with their cultural or ancestral roots
  Liturgical = 3, // Used in religious or ceremonial contexts
  Archival = 2, // A language that was used in the past but preserved primarily in documents rather than used for communication
  Constructed = 1, // A language that was intentionally created, often as an auxiliary communication system or artistic exercise
  Undetermined = 0,

  // Standard, // Used in official or formal contexts
  // Vernacular, // Used in everyday spoken contexts, particularly among families and friends
  // Academic, // Historically used in academic contexts
  // Cultural, // Used in religious or cultural events, part of a revitalization movement but not widely used in everyday contexts
}

export const AllLanguageUses = getNumericEnumValues(LanguageUse);

export default LanguageUse;
