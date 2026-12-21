export enum VitalityBucket {
  Strong = 'Strong',
  Medium = 'Medium',
  Low = 'Low',
  Extinct = 'Extinct',
  Unknown = 'Unknown',
}

export enum VitalitySource {
  Metascore = 'Metascore',
  ISO = 'ISO',
  UNESCO = 'UNESCO',
  Glottolog = 'Glottolog',
}

export enum LanguageISOStatus {
  Living = 9, // L
  Constructed = 3, // C
  Historical = 1, // H
  Extinct = 0, // E
  SpecialCode = -1, // S
}

/** Endangerment ratings used by UNESCO and Glottolog. Higher is riskier. */
export enum RiskStatus {
  Safe = 0,
  Vulnerable = 1,
  Definitely = 2,
  Severely = 3,
  Critically = 4,
  Extinct = 5,
}
