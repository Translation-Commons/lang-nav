enum LanguageUse {
  Institutional = 6, // Used in official or formal contexts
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

export const AllLanguageUses = [
  LanguageUse.Undetermined,
  LanguageUse.Institutional,
  LanguageUse.Vernacular,
  LanguageUse.Heritage,
  LanguageUse.Liturgical,
  LanguageUse.Archival,
  LanguageUse.Constructed,
];

export default LanguageUse;
