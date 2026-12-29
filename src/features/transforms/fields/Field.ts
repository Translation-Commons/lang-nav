enum Field {
  // Common, put these first
  None = 'None', // Empty
  Population = 'Population', // Overall population, can be speaking and/or writing
  Code = 'Code',
  Name = 'Name',

  // Identity
  Endonym = 'Endonym',
  LanguageScope = 'Language Scope',
  WritingSystemScope = 'Writing System Scope',
  TerritoryScope = 'Territory Scope',
  VariantType = 'Variant Type',
  SourceType = 'Source Type',

  // Status
  Modality = 'Modality',
  LanguageUse = 'Language Use',
  DigitalSupport = 'Digital Support',
  CLDRCoverage = 'CLDR Coverage',
  UnicodeVersion = 'Unicode Version',
  BooksPublished = 'Books Published',

  Indigeneity = 'Indigeneity',
  GovernmentStatus = 'Government Status',
  ECRMLProtection = 'ECRML Protection',
  LanguageFormedHere = 'Language Formed Here',
  HistoricPresence = 'Historic Presence',

  // Status - Vitality
  VitalityMetascore = 'Vitality: Metascore',
  Endangerment = 'Endangerment',
  ISOStatus = 'ISO Status',

  // Relation - Objects
  LanguagePrimary = 'Primary Language',
  LanguageList = 'List of Languages',
  LanguageFamily = 'Language Family',
  WritingSystem = 'Writing System',
  OutputScript = 'Output Script',
  Region = 'Region', // primary region or parent territory
  TerritoryPrimary = 'TerritoryPrimary',
  TerritoryList = 'TerritoryList',
  Variant = 'Variant',
  Platform = 'Platform',
  Organization = 'Organization',
  SourceForPopulation = 'Source for Population',
  SourceForLanguage = 'Source for Language',

  // Relation - Counts
  CountOfLanguages = '# of Languages',
  CountOfWritingSystems = '# of Writing Systems',
  CountOfChildTerritories = '# of Territories', // immediate children only
  CountOfCountries = '# of Countries', // recursive, only counting countries
  CountOfCensuses = '# of Censuses',
  CountOfVariants = '# of Variants',
  CountOfKeyboards = '# of Keyboards',

  // Quantity
  Coordinates = 'Coordinates', // Lat + Long
  Latitude = 'Latitude',
  Longitude = 'Longitude',
  Area = 'Area',
  Depth = 'Depth',
  Literacy = 'Literacy',

  // Quantity - Population
  PopulationDirectlySourced = 'Population Directly Sourced',
  PopulationSpeaking = 'Population (Speaking)',
  PopulationWriting = 'Population (Writing)',
  PopulationOfDescendants = 'Population of Descendants',

  // Quantity - Population Percent
  PercentOfTerritoryPopulation = '% of Territory Population',
  PercentOfOverallLanguageSpeakers = '% of Overall Language Speakers',
  PopulationPercentInBiggestDescendantLanguage = 'Biggest Descendant Relative Population',

  // Other
  Date = 'Date',
  Description = 'Description',
  Characters = 'Characters',
  Selected = 'Selected',
}

export default Field;
