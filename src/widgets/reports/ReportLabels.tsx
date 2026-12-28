import ReportID from './ReportID';

const ReportLabels: Record<ReportID, string> = {
  [ReportID.CensusCountries]: 'Countries',
  [ReportID.CensusInputTool]: 'Census TSV Validation',
  [ReportID.EntitiesMissingFields]: 'Missing Fields',
  [ReportID.LanguageDescendants]: 'Descendants',
  [ReportID.LanguagePaths]: 'Paths',
  [ReportID.LanguagePlurals]: 'Plurals',
  [ReportID.LanguageScopeIssues]: 'Scope Issues',
  [ReportID.LanguagesDubious]: 'Dubious Languages',
  [ReportID.LanguagesWithAmbiguousNames]: 'Ambiguous Names',
  [ReportID.LocaleCitationCompleteness]: 'Citation Completeness',
  [ReportID.LocaleIndigeneity]: 'Indigeneity',
  [ReportID.LocalesPotential]: 'Potential Locales',
  [ReportID.LocalesLanguagesWithout]: 'Languages without Locales',
  [ReportID.None]: 'Select a report or tool',
  [ReportID.VariantsAnnotationTool]: 'Annotation Tool',
  [ReportID.WritingSystemsLanguagesWithout]: 'Languages without Writing Systems',
  [ReportID.CharacterInventory]: 'Character Inventory',
  [ReportID.LanguageUsage]: 'Language Usage',

  [ReportID.DigitalCoverage]: 'Digital Coverage v Reach',
  [ReportID.DigitalScorecard]: 'Digital Support Scorecard',
  [ReportID.VitalityFadingLights]: 'Languages Falling Silent',
  [ReportID.LivingOverview]: 'Living Languages Overview',
  [ReportID.LivingLanguagesBySpeakers]: 'Living Languages by Speakers',
};

export default ReportLabels;
