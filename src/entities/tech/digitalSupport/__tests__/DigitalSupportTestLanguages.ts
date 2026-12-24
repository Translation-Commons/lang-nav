import { KeyboardData, KeyboardPlatform } from '@entities/keyboard/KeyboardTypes';
import { WikipediaStatus } from '@entities/language/digitalsupport/DigitalSupportTypes';
import { getBaseLanguageData, LanguageData } from '@entities/language/LanguageTypes';
import { TechScope, TechSupportData } from '@entities/tech/TechnologyTypes';
import { CLDRCoverageLevel } from '@entities/types/CLDRTypes';
import { EntityType } from '@entities/types/EntityTypes';
import { WritingSystemData } from '@entities/writingsystem/WritingSystemTypes';

export function getTestLanguage(overrides: Partial<LanguageData> = {}): LanguageData {
  return Object.assign(getBaseLanguageData('tst', 'Test'), overrides);
}

export function getTechSupport(
  techShortName: string,
  { level, maxLevel }: { level?: number; maxLevel?: number } = {},
): TechSupportData {
  return {
    languageCodePath: 'tst',
    name: 'Test',
    techShortName,
    level,
    tech: {
      type: EntityType.Technology,
      ID: 'tech.' + techShortName,
      codeDisplay: techShortName,
      nameDisplay: techShortName,
      names: [techShortName],
      scope: TechScope.Product,
      organizationCode: 'Test',
      maxLevel,
    },
  };
}

export function getKeyboard(platform: KeyboardPlatform): KeyboardData {
  return {
    type: EntityType.Keyboard,
    ID: 'kb-' + platform,
    codeDisplay: 'kb-' + platform,
    nameDisplay: platform + ' keyboard',
    names: [platform + ' keyboard'],
    inputTechCode: platform,
    languageCodes: ['tst'],
    inputScriptCode: 'Latn',
    outputScriptCode: 'Latn',
  };
}

export function getWritingSystem(ID: string, unicodeVersion?: number): WritingSystemData {
  return { ID, nameDisplay: ID, unicodeVersion } as WritingSystemData;
}

/** Every factor in the scorecard scores 100 for this language. */
export function getFullySupportedLanguage(): LanguageData {
  const latin = getWritingSystem('Latn', 1.1);
  return getTestLanguage({
    pop: { speaking: {}, writing: {}, overall: 1_000_000 },
    primaryWritingSystem: latin,
    writingSystems: { Latn: latin },
    keyboards: [getKeyboard(KeyboardPlatform.Keyman), getKeyboard(KeyboardPlatform.GBoard)],
    booksEst: 1_000,
    wikipedias: [
      {
        titleEnglish: 'Test',
        titleLocal: 'Test',
        status: WikipediaStatus.Active,
        languageName: 'Test',
        scriptCodes: ['Latn'],
        wikipediaSubdomain: 'tst',
        localeCodes: 'tst',
        articles: 1_000_000,
        activeUsers: 10,
        url: 'https://tst.wikipedia.org',
      },
    ],
    udhr: [{ languageCodePath: 'tst', name: 'Test', variant: '', documentURL: 'test' }],
    CLDR: {
      coverage: {
        countOfCLDRLocales: 1,
        targetCoverageLevel: CLDRCoverageLevel.Modern,
        actualCoverageLevel: CLDRCoverageLevel.Modern,
        inICU: true,
      },
    },
    techSupport: [
      'Grammarly',
      'Quillbot',
      'LanguageTool',
      'GTranslate',
      'MS Translator',
      'win11',
      'macOS',
      'iOS',
      'Android',
      'fbweb',
      'fb4a',
      'fblite',
      'fbios',
      'igweb',
      'ig4a',
      'igios',
      'Claude',
      'Khaya',
      'Vosk',
      'IBM Watson',
      'Cohere Transcribe',
      'Azure Speech',
      'Google Speech Recognition',
    ].map((name) => getTechSupport(name)),
  });
}
