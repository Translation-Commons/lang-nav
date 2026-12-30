import { EntityType } from '@entities/types/EntityTypes';

import enforceExhaustiveSwitch from '@shared/lib/enforceExhaustiveness';
import { unique } from '@shared/lib/setUtils';

import Transform from '../TransformEnum';

import Field from './Field';

// Common fields available across most entity types
const COMMON_FIELDS: Field[] = [
  Field.None,
  Field.Code,
  Field.Name,
  Field.Population,
  Field.Selected,
];

// Fields that are in development and not yet available for use in transforms but there may be placeholder values
export const FIELDS_IN_DEVELOPMENT: Field[] = [Field.SourceType, Field.Indigeneity, Field.Selected];

/**
 * These fields are technically available for entities but are redundant with others so
 * they can be used but are hidden from selectors.
 *
 * For example a Language.language is just the Language.name again
 * or Variant.CountOfVariants is 1 (itself)
 *
 * Sometimes though we re-interpret the field meaning, eg. Language.CountOfLanguages is
 * the number of child language nodes.
 */
export const UNINTERESTING_FIELD_COMBINATIONS: Record<EntityType, Field[]> = {
  [EntityType.Language]: [Field.LanguagePrimary, Field.VariantType],
  [EntityType.Territory]: [Field.PopulationDirectlySourced, Field.PopulationSpeaking],
  [EntityType.WritingSystem]: [
    Field.WritingSystem,
    Field.CountOfWritingSystems,
    Field.PopulationOfDescendants,
  ],
  [EntityType.Orthography]: [Field.Population],
  [EntityType.Variant]: [Field.Variant, Field.CountOfVariants],
  [EntityType.Locale]: [Field.LanguageList, Field.TerritoryList],
  [EntityType.Keyboard]: [],
  [EntityType.Census]: [
    Field.CountOfCensuses,
    Field.CountOfChildTerritories,
    Field.CountOfCountries,
    Field.TerritoryList,
  ],
  [EntityType.Org]: [Field.Organization, Field.CountOfCountries],
  [EntityType.Technology]: [],
};

// Specific fields available per entity type
function getSpecificFieldsForEntityType(entType: EntityType): Field[] {
  switch (entType) {
    case EntityType.Locale:
      return [
        Field.Endonym,
        Field.LanguageScope,
        Field.WritingSystemScope,
        Field.TerritoryScope,
        Field.SourceType,

        Field.Modality,
        Field.LanguageUse,

        Field.DigitalSupport, // indirectly supported, from languages
        // Field.CLDRCoverage, // Currently broken

        Field.Indigeneity,
        Field.LanguageFormedHere,
        Field.HistoricPresence,
        Field.GovernmentStatus,

        Field.VitalityMetascore, // not particularly useful
        Field.Endangerment,
        Field.ISOStatus,

        Field.PopulationDirectlySourced,
        Field.PopulationSpeaking,
        Field.PopulationWriting,
        Field.Literacy,
        Field.PercentOfOverallLanguageSpeakers,
        Field.PercentOfTerritoryPopulation,

        Field.LanguagePrimary,
        Field.LanguageList,
        Field.LanguageFamily,
        Field.WritingSystem,
        Field.TerritoryPrimary,
        Field.Region,
        Field.Variant,
        Field.Organization,
        Field.SourceForPopulation,
        Field.SourceForLanguage,

        Field.CountOfLanguages,
        Field.CountOfWritingSystems,
        Field.CountOfCountries,
        Field.CountOfChildTerritories,
        Field.CountOfCensuses,
        Field.CountOfVariants,

        Field.Depth,
        Field.Coordinates,
        Field.Latitude,
        Field.Longitude,
      ];
    case EntityType.Territory:
      return [
        Field.Endonym,
        Field.TerritoryScope,

        Field.LanguagePrimary,
        Field.LanguageList,
        Field.LanguageFamily,
        Field.WritingSystem,
        Field.TerritoryPrimary, // Equivalent to DisplayName for territories
        Field.TerritoryList, // UN region schema
        Field.Region,

        Field.CountOfLanguages,
        Field.CountOfWritingSystems,
        Field.CountOfCountries,
        Field.CountOfChildTerritories,
        Field.CountOfCensuses,

        Field.Depth,
        Field.Literacy,
        Field.Area,

        Field.Coordinates,
        Field.Latitude,
        Field.Longitude,

        Field.PopulationDirectlySourced,
        // Field.PopulationSpeaking, // Not currently interesting, we have no information on non-speaking population to contrast
        Field.PopulationWriting,
        Field.PopulationOfDescendants,
        Field.PercentOfTerritoryPopulation,
        Field.PopulationPercentInBiggestDescendantLanguage,
      ];
    case EntityType.Language:
      return [
        Field.Endonym,
        Field.LanguageScope,

        Field.Modality,
        Field.LanguageUse,

        Field.DigitalSupport,
        Field.CLDRCoverage,
        Field.BooksPublished,

        Field.VitalityMetascore,
        Field.Endangerment,
        Field.ISOStatus,

        Field.LanguagePrimary, // Equivalent to DisplayName for languages
        Field.LanguageList, // Language Lineage
        Field.LanguageFamily,
        Field.WritingSystem,
        Field.TerritoryPrimary,
        Field.TerritoryList,
        Field.Variant,
        Field.SourceForPopulation,
        Field.SourceForLanguage,
        // Field.Region, // TODO

        Field.CountOfLanguages,
        Field.CountOfKeyboards,
        Field.CountOfWritingSystems,
        Field.CountOfCountries,
        Field.CountOfVariants,

        Field.Depth,
        Field.Literacy,

        Field.Coordinates,
        Field.Latitude,
        Field.Longitude,

        Field.PopulationSpeaking,
        Field.PopulationWriting,
        Field.PopulationDirectlySourced,
        Field.PopulationOfDescendants,
        Field.PopulationPercentInBiggestDescendantLanguage,
        Field.PercentOfOverallLanguageSpeakers,

        Field.Characters,
      ];
    case EntityType.Census:
      return [
        Field.TerritoryScope,
        Field.SourceType,
        Field.LanguageUse,

        Field.TerritoryPrimary,
        Field.Region,
        Field.Organization,
        Field.SourceForPopulation,

        Field.CountOfLanguages,
        Field.CountOfChildTerritories, // 0 or 1
        Field.CountOfCountries, // 0 or 1
        Field.CountOfCensuses, // always 1 for census entities, but useful for transforms that look at related entities

        Field.PopulationDirectlySourced,
        Field.PercentOfTerritoryPopulation,

        Field.Date,
      ];
    case EntityType.WritingSystem:
      return [
        Field.Endonym,
        Field.WritingSystemScope,

        Field.LanguagePrimary,
        Field.LanguageList,
        Field.WritingSystem, // Equivalent to DisplayName for writing systems
        Field.TerritoryPrimary,
        Field.TerritoryList,

        Field.CountOfLanguages,
        Field.CountOfKeyboards,
        Field.CountOfCountries,
        Field.CountOfWritingSystems,

        Field.PopulationWriting,
        Field.PopulationOfDescendants,

        Field.Depth,
        Field.UnicodeVersion,
        Field.Characters,
        // Field.Literacy, Data not available yet
      ];
    case EntityType.Orthography:
      return [Field.LanguagePrimary, Field.WritingSystem, Field.Characters];
    case EntityType.Variant:
      return [
        Field.VariantType,

        Field.LanguagePrimary,
        Field.LanguageList,
        Field.WritingSystem,
        Field.TerritoryPrimary,
        Field.TerritoryList,
        // Field.Keyboard,

        Field.CountOfLanguages,
        Field.CountOfWritingSystems, // May be poorly defined
        Field.CountOfChildTerritories,
        Field.CountOfCountries, // 0 or 1
        Field.CountOfVariants,

        Field.PopulationSpeaking,
        Field.PopulationWriting,

        Field.Date,
        Field.Description,
      ];
    case EntityType.Keyboard:
      return [
        // Field.LanguageScope,
        Field.WritingSystemScope, // Technically possible but uninteresting
        Field.TerritoryScope,

        // Field.LanguageUse,
        // Field.VitalityMetascore,
        // Field.ISOStatus, // TODO get the highest ISO status for the languages associated with this keyboard

        Field.LanguagePrimary,
        Field.LanguageList,
        Field.WritingSystem,
        Field.TerritoryPrimary,
        Field.Platform,
        Field.OutputScript,
        Field.Variant,

        Field.CountOfWritingSystems, // May be poorly defined
        Field.CountOfCountries, // 0 or 1
        Field.CountOfVariants,
      ];
    case EntityType.Org:
      return [
        Field.Endonym,

        Field.SourceType,
        Field.Organization,
        Field.Platform,

        // Field.CountOfLanguages,
        Field.CountOfCensuses,

        Field.TerritoryPrimary,
      ];

    case EntityType.Technology:
      return [
        Field.Organization,
        Field.Platform,
        Field.SourceForPopulation,
        Field.CountOfKeyboards,

        Field.CountOfLanguages,
        Field.LanguageList,
      ];
    default:
      return enforceExhaustiveSwitch(entType);
  }
}

function getFieldsForTransform(transform: Transform): Field[] {
  switch (transform) {
    case Transform.Sort:
      // Easier to list fields that aren't sortable than to list all that are, since most are
      return Object.values(Field).filter((f) => ![Field.None, Field.Coordinates].includes(f));
    case Transform.Color:
      // Ordered by preferred UI grouping: quantitative first, then text fields
      return [
        Field.None,
        Field.Population,

        Field.Area,
        Field.Depth,

        Field.CountOfLanguages,
        Field.CountOfKeyboards,
        Field.CountOfWritingSystems,
        Field.CountOfCountries,
        Field.CountOfChildTerritories,
        Field.CountOfCensuses,
        Field.CountOfVariants,

        Field.Literacy,

        Field.Modality,
        Field.LanguageUse,

        Field.DigitalSupport,
        Field.CLDRCoverage,
        Field.UnicodeVersion,
        Field.BooksPublished,

        Field.VitalityMetascore,
        Field.Endangerment,
        Field.ISOStatus,

        Field.Indigeneity,
        Field.LanguageFormedHere,
        Field.HistoricPresence,
        Field.GovernmentStatus,

        // Field.Coordinates, we don't support 2D color scales right now
        Field.Latitude,
        Field.Longitude,

        Field.PopulationDirectlySourced,
        Field.PopulationSpeaking,
        Field.PopulationWriting,
        Field.PercentOfOverallLanguageSpeakers,
        Field.PercentOfTerritoryPopulation,
        Field.PopulationOfDescendants,
        Field.PopulationPercentInBiggestDescendantLanguage,
        Field.Date,

        Field.Name,
        Field.Endonym,
        Field.Code,
        Field.LanguageScope,
        Field.WritingSystemScope,
        Field.TerritoryScope,

        Field.LanguagePrimary,
        Field.LanguageFamily,
        Field.TerritoryPrimary,
        Field.WritingSystem,
      ];
    case Transform.Scale:
      return [
        Field.None,
        Field.Population,
        Field.Area,
        Field.Depth,

        Field.LanguageScope,
        Field.TerritoryScope,

        Field.CountOfLanguages,
        Field.CountOfKeyboards,
        Field.CountOfWritingSystems,
        Field.CountOfCountries,
        Field.CountOfChildTerritories,
        Field.CountOfCensuses,
        Field.CountOfVariants,

        Field.PopulationDirectlySourced,
        Field.PopulationSpeaking,
        Field.PopulationWriting,
        Field.PercentOfOverallLanguageSpeakers,

        Field.BooksPublished,
      ];
    case Transform.Search:
      // TODO integrate search better with field types and/or merge with searching
      return [Field.Name, Field.Code, Field.Endonym];
    case Transform.Filter:
      return getFilterFields();
    default:
      return enforceExhaustiveSwitch(transform);
  }
}

export type FilterField = Extract<
  Field,
  | Field.Name
  | Field.TerritoryList
  | Field.LanguageList
  | Field.LanguageFamily
  | Field.SourceForLanguage
  | Field.WritingSystem
  | Field.Organization
  | Field.Modality
  | Field.LanguageUse
  | Field.LanguageScope
  | Field.TerritoryScope
  | Field.Endangerment
  | Field.ISOStatus
  | Field.Population
  | Field.DigitalSupport
  | Field.CLDRCoverage
  | Field.Selected
>;

// Ordered by preferred UI grouping: search string, then connections, then statuses, then population
// This also affects which filters happen first
export function getFilterFields(): FilterField[] {
  return [
    Field.Name,
    Field.TerritoryList,
    Field.LanguageList,
    Field.LanguageFamily,
    Field.SourceForLanguage,
    Field.WritingSystem,
    Field.Organization,
    Field.Modality,
    Field.LanguageUse,
    Field.LanguageScope,
    Field.TerritoryScope,
    Field.Endangerment,
    Field.ISOStatus,
    Field.Population,
    Field.DigitalSupport,
    Field.CLDRCoverage,
    Field.Selected,
  ];
}

/**
 * Returns all fields available for a given entity type.
 * This is the authoritative list that other UIs (sorting, coloring, scaling) intersect with.
 */
function getFieldsForEntityType(entType: EntityType): Field[] {
  const specific = getSpecificFieldsForEntityType(entType);
  return unique([...COMMON_FIELDS, ...specific]).filter(
    (f) => !UNINTERESTING_FIELD_COMBINATIONS[entType].includes(f),
  );
}

/**
 * Helper to intersect the fields available for a transform with fields that exist for an entity type.
 * Preserves the order from the transform list.
 */
export function getApplicableFields(transform?: Transform, entType?: EntityType): Field[] {
  const transformFields = transform ? getFieldsForTransform(transform) : Object.values(Field);
  const entFields = entType ? getFieldsForEntityType(entType) : Object.values(Field);
  const applicableFields = transformFields.filter(
    (f) => entFields.includes(f) && !FIELDS_IN_DEVELOPMENT.includes(f),
  );

  // Special case because filters use a fixed subset of fields and ents without interesting lists may still have a primary connection
  if (transform === Transform.Filter) {
    if (entFields.includes(Field.LanguagePrimary)) applicableFields.push(Field.LanguageList);
    if (entFields.includes(Field.TerritoryPrimary)) applicableFields.push(Field.TerritoryList);
  }
  return unique(applicableFields);
}

export function isFieldApplicable(
  field: Field,
  transform?: Transform,
  entType?: EntityType,
): boolean {
  // Special case because filters use a fixed subset of fields and ents without interesting lists may still have a primary connection
  if (field === Field.LanguageList && transform === Transform.Filter)
    if (isFieldApplicable(Field.LanguagePrimary, undefined, entType)) return true;
  if (field === Field.TerritoryList && transform === Transform.Filter)
    if (isFieldApplicable(Field.TerritoryPrimary, undefined, entType)) return true;

  return (
    (transform ? getFieldsForTransform(transform).includes(field) : true) &&
    (entType ? getFieldsForEntityType(entType).includes(field) : true) &&
    !FIELDS_IN_DEVELOPMENT.includes(field) &&
    (entType ? !UNINTERESTING_FIELD_COMBINATIONS[entType].includes(field) : true)
  );
}
