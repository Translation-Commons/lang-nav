import React from 'react';

import enforceExhaustiveSwitch from '@shared/lib/enforceExhaustiveness';
import ExternalLink from '@shared/ui/ExternalLink';

import { DigitalSupportFactor } from './DigitalSupportTypes';

const DigitalSupportFactorSource: React.FC<{ factor: DigitalSupportFactor }> = ({ factor }) => {
  const source = getDigitalSupportFactorSource(factor);

  if (source.includes('http')) {
    return <ExternalLink href={source} showDomainOnly />;
  }

  return source;
};

export function getDigitalSupportFactorSource(factor: DigitalSupportFactor): string {
  switch (factor) {
    // Communication
    case DigitalSupportFactor.UnicodeEncoding:
      return 'Check if the primary writing system for the language has a unicode version';

    case DigitalSupportFactor.Keyman:
      return 'https://api.keyman.com/search/2.0/';
    case DigitalSupportFactor.Gboard:
      return 'https://support.google.com/gboard/answer/6380730#zippy=%2Cchoose-languages-layouts%2Cfind-supported-languages';

    case DigitalSupportFactor.Grammarly:
      return 'https://www.grammarly.com/languages';
    case DigitalSupportFactor.QuillBot:
      return 'https://help.quillbot.com/hc/en-us/articles/4541525640727-What-languages-does-Quillbot-work-in';
    case DigitalSupportFactor.LanguageTool:
      return 'https://dev.languagetool.org/languages';

    // Content
    case DigitalSupportFactor.BooksPublishedAnnually:
      return 'https://en.wikipedia.org/wiki/Books_published_per_language_per_annum';
    case DigitalSupportFactor.Wikipedia:
      return 'https://en.wikipedia.org/wiki/List_of_Wikipedias';
    case DigitalSupportFactor.UDHR:
      return 'https://www.ohchr.org/en/search?f%5B0%5D=event_type_taxonomy_term_name%3AUniversal%20Declaration%20of%20Human%20Rights';

    case DigitalSupportFactor.CLDR:
      return 'https://www.unicode.org/cldr/charts/latest/supplemental/locale_coverage.html';
    case DigitalSupportFactor.ICU:
      return 'https://www.unicode.org/cldr/charts/latest/supplemental/locale_coverage.html';

    case DigitalSupportFactor.GTranslate:
      return 'https://translate.google.com/';
    case DigitalSupportFactor.MSTranslator:
      return 'https://learn.microsoft.com/en-us/azure/ai-services/translator/language-support';

    case DigitalSupportFactor.AzureSpeech:
      return 'https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=stt';
    case DigitalSupportFactor.CohereTranscribe:
      return 'https://docs.cohere.com/docs/transcribe';
    case DigitalSupportFactor.GoogleSpeechRecognition:
      return 'https://en.wikipedia.org/wiki/Speech_Recognition_%26_Synthesis';
    case DigitalSupportFactor.IBMWatson:
      return 'https://cloud.ibm.com/docs/speech-to-text?topic=speech-to-text-about#about';
    case DigitalSupportFactor.Khaya:
      return 'https://studio.khaya.ai/?tab=speech';
    case DigitalSupportFactor.Vosk:
      return 'https://github.com/alphacep/vosk-api/';

    // Interfaces
    case DigitalSupportFactor.Win11:
      return 'https://support.microsoft.com/en-US/Windows/Hardware/Input-Devices/language-packs-for-windows#windowsversion=windows_11';
    case DigitalSupportFactor.macOS:
      return 'https://www.apple.com/macos/feature-availability/#system-language';
    case DigitalSupportFactor.iOS:
      return 'https://www.apple.com/ios/feature-availability/#system-language-system-language';
    case DigitalSupportFactor.Android:
      return 'https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/core/res/res/values/locale_config.xml';

    case DigitalSupportFactor.Facebook:
      return 'https://www.facebook.com/settings/?tab=language';
    case DigitalSupportFactor.Instagram:
      return 'https://www.instagram.com/language/preferences/';

    case DigitalSupportFactor.ClaudeSonnet:
      return '';
    default:
      enforceExhaustiveSwitch(factor);
  }
}

export default DigitalSupportFactorSource;
