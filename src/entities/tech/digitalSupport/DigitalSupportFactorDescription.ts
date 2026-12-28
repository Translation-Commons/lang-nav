import enforceExhaustiveSwitch from '@shared/lib/enforceExhaustiveness';

import { DigitalSupportFactor } from './DigitalSupportTypes';

export function getDigitalSupportFactorDescription(factor: DigitalSupportFactor): string {
  switch (factor) {
    // Communication
    case DigitalSupportFactor.UnicodeEncoding:
      return 'If the primary writing system for the language is encoded to Unicode it has a full score, otherwise a partial score for how many common writing systems for this language are supported.';

    case DigitalSupportFactor.Keyman:
      return 'Keyman is the largest repository of keyboard layouts for different languages across the world.';
    case DigitalSupportFactor.Gboard:
      return '';

    case DigitalSupportFactor.Grammarly:
      return '';
    case DigitalSupportFactor.QuillBot:
      return 'Quillbot offers many kinds of input assistance: Paraphraser, Grammar Checker, "Flow, Summarizer, Citation Generator, and Plagiarism Checker", and Translator. Languages counted by how many features of these are supported.';
    case DigitalSupportFactor.LanguageTool:
      return '';

    // Content
    case DigitalSupportFactor.BooksPublishedAnnually:
      return 'The number of books published annually in a given language. Scores are weighted by the number of speakers of the language. Some languages may not have data from the original source but may indeed have publications.';
    case DigitalSupportFactor.Wikipedia:
      return 'Wikipedia has multiple language editions, additionally there are languages with a wikipedia "incubator" that are in development. Scores for released Wikipedias are weighted by the number of articles written over how many people understand the language.';
    case DigitalSupportFactor.UDHR:
      return '';

    case DigitalSupportFactor.CLDR:
      return 'CLDR collects many values for languages, including number format patterns and UI-focused translations (eg. Language names, Timezones, Measurement units) as well as Emoji search keywords.';
    case DigitalSupportFactor.ICU:
      return 'Languages that have "graduated" from CLDR are added to the ICU library so any software can use the common Unicode libraries to format numbers, dates and currencies.';

    case DigitalSupportFactor.GTranslate:
      return '';
    case DigitalSupportFactor.MSTranslator:
      return '';

    case DigitalSupportFactor.AzureSpeech:
      return '';
    case DigitalSupportFactor.CohereTranscribe:
      return '';
    case DigitalSupportFactor.GoogleSpeechRecognition:
      return '';
    case DigitalSupportFactor.IBMWatson:
      return '';
    case DigitalSupportFactor.Khaya:
      return '';
    case DigitalSupportFactor.Vosk:
      return '';

    // Interfaces
    case DigitalSupportFactor.Win11:
      return '';
    case DigitalSupportFactor.macOS:
      return '';
    case DigitalSupportFactor.iOS:
      return '';
    case DigitalSupportFactor.Android:
      return '';

    case DigitalSupportFactor.Facebook:
      return "This counts Facebook's 4 major apps: Facebook for Web, Facebook for iOS, Facebook for Android, and Facebook Lite (the lightweight version of Facebook for Android for emerging markets).";
    case DigitalSupportFactor.Instagram:
      return 'This counts the 3 biggest Instagram apps: Instagram for Web, Instagram for iOS, and Instagram for Android.';

    case DigitalSupportFactor.ClaudeSonnet:
      return '';
    default:
      enforceExhaustiveSwitch(factor);
  }
}
