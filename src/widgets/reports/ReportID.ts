// ID should be entity type (usually plural) followed by specific information, even if it is ungrammatical.
// Names can change but the numeric values, since the numeric values are used in the URL params and should not change.
enum ReportID {
  None = 0, // number = 0, so it will be treated as falsy in conditional checks
  CensusCountries = 1,
  CensusInputTool = 2,

  LanguagesWithAmbiguousNames = 3,
  LanguagesDubious = 4,
  LanguageDescendants = 5,
  LanguagePaths = 6,
  LanguageScopeIssues = 7,
  LanguagePlurals = 14,
  LanguageUsage = 17,

  LocaleCitationCompleteness = 8,
  LocaleIndigeneity = 9,
  LocalesPotential = 10,
  LocalesLanguagesWithout = 11,

  VariantsAnnotationTool = 12,
  WritingSystemsLanguagesWithout = 13,
  EntitiesMissingFields = 15, // Useful for all entities
  CharacterInventory = 16,

  // Dashboards
  DigitalCoverage = 18,
  DigitalScorecard = 19,
  VitalityFadingLights = 20,
  LivingOverview = 21,
  LivingLanguagesBySpeakers = 22,
}

export default ReportID;
