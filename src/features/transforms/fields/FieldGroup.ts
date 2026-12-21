import enforceExhaustiveSwitch from '@shared/lib/enforceExhaustiveness';

import Field from './Field';

export enum FieldGroup {
  Identity,
  Status,
  Relation,
  CountOf,
  Quantity,
  Population,
  Other,
}

export function getFieldGroup(field: Field): FieldGroup {
  switch (field) {
    case Field.Code:
      return FieldGroup.Identity; // Code
    case Field.Name:
    case Field.Endonym:
      return FieldGroup.Identity; // Name
    case Field.LanguageScope:
    case Field.WritingSystemScope:
    case Field.TerritoryScope:
    case Field.VariantType:
    case Field.SourceType:
      return FieldGroup.Identity; // Scope

    case Field.Modality: // Status
    case Field.LanguageUse:
      return FieldGroup.Status; // Status
    case Field.Indigeneity:
    case Field.HistoricPresence:
    case Field.LanguageFormedHere:
    case Field.GovernmentStatus:
    case Field.ECRMLProtection:
      return FieldGroup.Status; // Status - Indigeneity
    case Field.DigitalSupport:
    case Field.CLDRCoverage:
    case Field.UnicodeVersion:
      return FieldGroup.Status; // Status - Digital Support
    case Field.VitalityMetascore:
    case Field.Endangerment:
    case Field.ISOStatus:
      return FieldGroup.Status; // Vitality

    case Field.LanguagePrimary:
    case Field.LanguageList:
    case Field.LanguageFamily:
    case Field.WritingSystem:
    case Field.OutputScript:
    case Field.TerritoryPrimary:
    case Field.TerritoryList:
    case Field.Region:
    case Field.Variant:
    case Field.Platform:
    case Field.Organization:
    case Field.SourceForLanguage:
    case Field.SourceForPopulation:
      return FieldGroup.Relation;

    case Field.CountOfLanguages:
    case Field.CountOfKeyboards:
    case Field.CountOfWritingSystems:
    case Field.CountOfChildTerritories:
    case Field.CountOfCountries:
    case Field.CountOfCensuses:
    case Field.CountOfVariants:
      return FieldGroup.CountOf; // Count

    case Field.Area:
    case Field.Depth:
    case Field.Coordinates:
    case Field.Latitude:
    case Field.Longitude:
    case Field.Literacy:
    case Field.BooksPublished:
      return FieldGroup.Quantity;

    case Field.Population:
    case Field.PopulationDirectlySourced:
    case Field.PopulationSpeaking:
    case Field.PopulationWriting:
    case Field.PopulationOfDescendants:
      return FieldGroup.Population; // Population
    case Field.PercentOfTerritoryPopulation:
    case Field.PercentOfOverallLanguageSpeakers:
    case Field.PopulationPercentInBiggestDescendantLanguage:
      return FieldGroup.Population; // Population Percent

    case Field.Date:
    case Field.None:
    case Field.Description:
    case Field.Characters:
      return FieldGroup.Other;
    default:
      enforceExhaustiveSwitch(field);
  }
}

export function getFieldGroups(): FieldGroup[] {
  return Object.values(FieldGroup).filter((value) => typeof value === 'number');
}

export function getFieldsInGroup(fieldGroup: FieldGroup): Field[] {
  return Object.values(Field).filter((field) => getFieldGroup(field) === fieldGroup);
}

export function getFieldGroupLabel(fieldGroup: FieldGroup): string {
  switch (fieldGroup) {
    case FieldGroup.Identity:
      return 'Identity';
    case FieldGroup.Status:
      return 'Status';
    case FieldGroup.Relation:
      return 'Relation';
    case FieldGroup.CountOf:
      return 'Count of';
    case FieldGroup.Quantity:
      return 'Quantity';
    case FieldGroup.Population:
      return 'Population';
    case FieldGroup.Other:
      return 'Other';
  }
}
