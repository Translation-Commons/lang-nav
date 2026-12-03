enum LanguageUse {
  Institutional, // Used in official or formal contexts
  Vernacular, // Used in everyday spoken contexts, particularly among families and friends
  Heritage, // Used by communities to maintain a connection with their cultural or ancestral roots
  Liturgical, // Used in religious or ceremonial contexts
  Archival, // A language that was used in the past but preserved primarily in documents rather than used for communication
  Constructed, // A language that was intentionally created, often as an auxiliary communication system or artistic exercise

  // Standard, // Used in official or formal contexts
  // Vernacular, // Used in everyday spoken contexts, particularly among families and friends
  // Academic, // Historically used in academic contexts
  // Cultural, // Used in religious or cultural events, part of a revitalization movement but not widely used in everyday contexts
}

export const AllLanguageUses = [
  LanguageUse.Institutional,
  LanguageUse.Vernacular,
  LanguageUse.Heritage,
  LanguageUse.Liturgical,
  LanguageUse.Archival,
  LanguageUse.Constructed,
];

export default LanguageUse;
