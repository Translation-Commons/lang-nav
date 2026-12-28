import { getNumericEnumValues } from '@shared/lib/enumUtils';

export enum DigitalSupportTier {
  Communication,
  Content,
  Interfaces,
}

export const AllDigitalSupportTiers = getNumericEnumValues(DigitalSupportTier);

export enum DigitalSupportCategory {
  // Communication
  Display,
  Keyboards,
  AssistiveTools,

  // Content
  Documentation,
  CurrencyAndDates,
  MachineTranslation,
  Speech,
  // Recommendation,

  // Interfaces
  OperatingSystems,
  SocialMedia,
  // PopularSoftware,
  AIKnowledgeTools,
}

export const AllDigitalSupportCategories = getNumericEnumValues(DigitalSupportCategory);

export enum DigitalSupportFactor {
  /** Communication */
  // Display
  UnicodeEncoding,

  // Keyboards
  Keyman,
  Gboard,

  // Assistive Tools
  Grammarly,
  QuillBot,
  LanguageTool,

  /** Content */
  // Documentation
  BooksPublishedAnnually,
  Wikipedia,
  UDHR, // UniversalDeclarationOfHumanRights

  // CurrencyAndDates,
  CLDR,
  ICU,

  // MachineTranslation
  GTranslate,
  MSTranslator,

  // Speech
  GoogleSpeechRecognition,
  AzureSpeech,
  IBMWatson,
  Vosk,
  CohereTranscribe,
  Khaya,

  // Recommendation

  /** Interfaces */
  // OperatingSystems
  Win11,
  macOS,
  iOS,
  Android,

  // SocialMedia
  Facebook,
  Instagram,

  // PopularSoftware

  // AIKnowledgeTools
  ClaudeSonnet,
}

export const DigitalSupportTierCategories: Record<DigitalSupportTier, DigitalSupportCategory[]> = {
  [DigitalSupportTier.Communication]: [
    DigitalSupportCategory.Display,
    DigitalSupportCategory.Keyboards,
    DigitalSupportCategory.AssistiveTools,
  ],
  [DigitalSupportTier.Content]: [
    DigitalSupportCategory.Documentation,
    DigitalSupportCategory.CurrencyAndDates,
    DigitalSupportCategory.MachineTranslation,
    DigitalSupportCategory.Speech,
    // DigitalSupportCategory.Recommendation,
  ],
  [DigitalSupportTier.Interfaces]: [
    DigitalSupportCategory.OperatingSystems,
    DigitalSupportCategory.SocialMedia,
    // DigitalSupportCategory.PopularSoftware,
    DigitalSupportCategory.AIKnowledgeTools,
  ],
};

export const DigitalSupportCategoryFactors: Record<DigitalSupportCategory, DigitalSupportFactor[]> =
  {
    [DigitalSupportCategory.Display]: [DigitalSupportFactor.UnicodeEncoding],
    [DigitalSupportCategory.Keyboards]: [DigitalSupportFactor.Keyman, DigitalSupportFactor.Gboard],
    [DigitalSupportCategory.AssistiveTools]: [
      DigitalSupportFactor.Grammarly,
      DigitalSupportFactor.QuillBot,
      DigitalSupportFactor.LanguageTool,
    ],

    [DigitalSupportCategory.Documentation]: [
      DigitalSupportFactor.BooksPublishedAnnually,
      DigitalSupportFactor.Wikipedia,
      DigitalSupportFactor.UDHR,
    ],
    [DigitalSupportCategory.CurrencyAndDates]: [
      DigitalSupportFactor.CLDR,
      DigitalSupportFactor.ICU,
    ],
    [DigitalSupportCategory.MachineTranslation]: [
      DigitalSupportFactor.GTranslate,
      DigitalSupportFactor.MSTranslator,
    ],
    [DigitalSupportCategory.Speech]: [
      DigitalSupportFactor.GoogleSpeechRecognition,
      DigitalSupportFactor.AzureSpeech,
      DigitalSupportFactor.IBMWatson,
      DigitalSupportFactor.Vosk,
      DigitalSupportFactor.CohereTranscribe,
      DigitalSupportFactor.Khaya,
    ],
    // [DigitalSupportCategory.Recommendation]: [],

    [DigitalSupportCategory.OperatingSystems]: [
      DigitalSupportFactor.Win11,
      DigitalSupportFactor.macOS,
      DigitalSupportFactor.iOS,
      DigitalSupportFactor.Android,
    ],
    [DigitalSupportCategory.SocialMedia]: [
      DigitalSupportFactor.Facebook,
      DigitalSupportFactor.Instagram,
    ],
    // [DigitalSupportCategory.PopularSoftware]: [],
    [DigitalSupportCategory.AIKnowledgeTools]: [DigitalSupportFactor.ClaudeSonnet],
  };

export function getDigitalSupportCategoryForFactor(
  factor: DigitalSupportFactor,
): DigitalSupportCategory | undefined {
  for (const [cat, factors] of Object.entries(DigitalSupportCategoryFactors)) {
    if (factors.includes(factor))
      return DigitalSupportCategory[cat as keyof typeof DigitalSupportCategory];
  }
  return undefined;
}

export type DigitalSupportColumn = {
  tier: DigitalSupportTier;
  cat?: DigitalSupportCategory;
  factor?: DigitalSupportFactor;
  showData?: boolean;
};

/** Whether AI product categories count toward tier scores unless the user opts in. */
export const DIGITAL_SUPPORT_INCLUDE_AI_BY_DEFAULT = false;

export function isCategoryAI(cat: DigitalSupportCategory): boolean {
  switch (cat) {
    case DigitalSupportCategory.AssistiveTools:
    case DigitalSupportCategory.MachineTranslation:
    case DigitalSupportCategory.Speech:
    case DigitalSupportCategory.AIKnowledgeTools:
      return true;
    default:
      return false;
  }
}
