/**
 * This file provides types for the language data used in the application.
 * It includes types for language codes, glottocodes, and language data.
 */

import React from 'react';

import type { RetirementReason } from '@features/data/load/extra_entities/ISORetirements';

import type { KeyboardData } from '@entities/keyboard/KeyboardTypes';
import type { LocaleData, PopulationSourceCategory } from '@entities/locale/LocaleTypes';
import type { OrthographyData } from '@entities/orthography/OrthographyTypes';
import type { TechSupportData } from '@entities/tech/TechnologyTypes';
import { EntityBase, EntityRef, EntityType } from '@entities/types/EntityTypes';
import type { VariantData } from '@entities/variant/VariantTypes';
import type { ScriptCode, WritingSystemData } from '@entities/writingsystem/WritingSystemTypes';

import type { CLDRCoverageData, CLDRLanguageMatchData } from '../types/CLDRTypes';

import type {
  DigitalSupportScore,
  UniversalDeclarationOfHumanRightsData,
  WikipediaData,
} from './digitalsupport/DigitalSupportTypes';
import LanguageUse from './usage/LanguageUse';
import type { LanguageISOStatus, UNESCOEndangerment } from './vitality/VitalityTypes';
import type { LanguageModality } from './writing/LanguageModality';

export type LanguageDictionary = Record<LanguageCode, LanguageData>;

export enum LanguageSource {
  Combined = 'Combined', // All combined, with preferred values
  ISO = 'ISO', // ISO 639-3, 639-5
  UNESCO = 'UNESCO', //  limiting to languages in the UNESCO World Atlas of Languages
  Glottolog = 'Glottolog',
  CLDR = 'CLDR', // ISO but with some CLDR-specific aliasing
}

export enum LanguageCodeFormat {
  Unset = 'Unset',
  Prefer3LetterISO = 'Prefer3LetterISO',
  Prefer2LetterISO = 'Prefer2LetterISO',
  PreferGlottocode = 'PreferGlottocode',
}

// LanguageCode is ideally an ISO-639 code, or a BCP047 formatted complex language tag
// should be formatted like ab or abc. But there are some languoids with different
// kinds of language codes here as well. This is the main index key for languages and languoids
// TODO Replace generic strings with some form of validation
export type ISO6391LanguageCode = string; // eg. en, es, zh
export type ISO6393LanguageCode = string; // eg. eng, spa, zho, cmn
export type ISO6395LanguageCode = string; // eg. ine (Indo-European)
export type ISO6392LanguageCode = ISO6393LanguageCode | ISO6395LanguageCode; // eg. eng, spa, zho, cmn, ine
export type Glottocode = string; // eg. stan1293, stan1288, clas1255, mand1415, indo1319
export type LanguageCode = ISO6391LanguageCode | ISO6392LanguageCode | Glottocode | string;

export enum LanguageScope {
  // larger value = broader scope
  BroadGrouping = 8,
  Family = 7,
  Subfamily = 6,
  Macrolanguage = 5,
  Intermediate = 4,
  Language = 3,
  Dialect = 2,
  SpecialCode = 1,
  // 0 is intentionally not included to avoid problems using truthy comparisons
}

export const isLanguageOrMacrolanguage = (scope?: LanguageScope): boolean =>
  scope === LanguageScope.Language || scope === LanguageScope.Macrolanguage;

// This field enumerates fields about the language that could have additional context.
// Right now it's limited to just warnings, but it should also be used when adding
// the capacity to flag new feedback.
export enum LanguageField {
  isoCode = 'ISO Code',
}

export type LanguageVitality = {
  meta?: number; // 0-9 based on other vitality scores
  iso?: LanguageISOStatus; // Derived
  glottolog?: UNESCOEndangerment; // Derived
  unesco?: UNESCOEndangerment; // Derived
  // potential other vitality estimates go here
};

export type LanguageSpecificPopulationData = {
  estimate?: number;
  source?: PopulationSourceCategory;
  fromLocales?: number;
  descendants?: number;
};

export type LanguagePopulationData = {
  overall?: number; // Higher of the 2: speaking or writing
  speaking: LanguageSpecificPopulationData;
  writing: LanguageSpecificPopulationData;
  rough?: number; // from languages.tsv
};

export interface LanguageData extends EntityBase {
  type: EntityType.Language;

  // Provided by the TSV files
  ID: LanguageCode; // Stable ID, favors ISO
  codeDisplay: LanguageCode; // Changes with different language source
  scope?: LanguageScope;

  nameCanonical: string; // Stays the same with different language source
  nameDisplay: string; // May update if a language source has a different name
  nameSubtitle?: string;
  nameEndonym?: string;
  nameFrench?: string;

  vitality?: LanguageVitality;
  viabilityConfidence?: string;
  viabilityExplanation?: string;

  pop: LanguagePopulationData;

  modality?: LanguageModality;
  primaryUse?: LanguageUse;
  primaryScriptCode?: ScriptCode;
  standardReason?: string; // For macrolanguages, the reason why the standard language is the one indicated

  warnings: Partial<Record<LanguageField, string>>;

  digitalSupportScore?: DigitalSupportScore;
  wikipedias?: WikipediaData[];
  udhr?: UniversalDeclarationOfHumanRightsData[];
  books?: number; // booksPublishedAnnually
  booksEst?: number; // estimated books published annually
  techSupport?: TechSupportData[];
  // Both endpoints reference the same PHOIBLE observation.
  phonemeInventoryComparisons?: Map<string, PhonemeInventoryComparison>;

  latitude?: number;
  longitude?: number;
  coordsSource?: LanguageSource;
  depth?: number; // Computed depth in the language family tree, with 0 being a root language

  // References to other entities, filled in after loading the TSV
  parentLanguage?: LanguageData;
  childLanguages: LanguageData[];
  largestDescendant?: LanguageData; // eg. Indo-European -> English, North Germanic -> Swedish
  standardLanguage?: EntityRef;

  locales: LocaleData[];
  primaryWritingSystem?: WritingSystemData;
  writingSystems: Record<ScriptCode, WritingSystemData>;
  orthographies?: OrthographyData[];
  variants?: VariantData[]; // links to IANA variants
  equivalentVariant?: VariantData; // eg. variant "newfound" === languoid "newf1239"
  keyboards?: KeyboardData[];

  // Fields that change based on the language source
  Combined: LanguageDataInSource;
  ISO: LanguageDataInSource & {
    code6391?: string;
    code6392b?: string; // Bibliographic codes
    status?: LanguageISOStatus;
    retirementReason?: RetirementReason;
  };
  UNESCO: LanguageDataInSource & {
    endangerment?: UNESCOEndangerment;
  };
  Glottolog: LanguageDataInSource & {
    endangerment?: UNESCOEndangerment;
  };
  CLDR: LanguageDataInSource & {
    coverage?: CLDRCoverageData;
    dataProvider?: LanguageData | LocaleData;
    languageMatch?: CLDRLanguageMatchData[];
  };
}

// Used to create a new language entity with minimal data
export function getBaseLanguageData(code: LanguageCode, name: string): LanguageData {
  return {
    type: EntityType.Language,
    ID: code,
    codeDisplay: code,
    nameCanonical: name,
    nameDisplay: name,
    names: [name],
    variants: [],
    locales: [],
    orthographies: [],
    writingSystems: {},
    childLanguages: [],
    warnings: {},
    pop: {
      speaking: {},
      writing: {},
    },

    // Source-specific data
    Combined: {},
    ISO: {},
    UNESCO: {},
    Glottolog: {},
    CLDR: {},
  };
}

// Since languages can be categorized by ISO, Glottolog, or other source, these values will vary based on the language source
type LanguageDataInSource = {
  code?: LanguageCode; // May be specific language source, eg. `spa` vs `es` or `stan1288`
  name?: string;
  scope?: LanguageScope;
  parentLanguageCode?: LanguageCode; // May be the source-specific one (eg. `es` or the canonical id eg. `spa`)
  parentLanguage?: LanguageData;
  childLanguages?: LanguageData[];
  notes?: React.ReactNode;
};
export type PhonemeInventoryComparison = {
  first: LanguageData;
  second: LanguageData;
  jaccard: number;
};
