import { getCLDRCoverage } from '@entities/language/digitalsupport/computeLanguageDigitalSupportStatus';
import { DigitalSupportStatus } from '@entities/language/digitalsupport/DigitalSupportTypes';
import type { LanguageData } from '@entities/language/LanguageTypes';
import { CLDRCoverageLevel } from '@entities/types/CLDRTypes';
import { getCLDRCoverageLevel, getCoverageLevelName } from '@entities/ui/CLDRCoverageLevels';

import enforceExhaustiveSwitch from '@shared/lib/enforceExhaustiveness';

import { getDigitalSupportStatusLabel } from '@strings/DigitalSupportStrings';

import { DigitalSupportFactor } from './DigitalSupportTypes';
import { getBestWikipedia } from './DigitalSupportWikipedia';
import getDigitalSupportFactorScore from './getDigitalSupportFactorScore';

/**
 * A plain-language reading of a factor score. `status` is only set when the score maps onto a
 * support state; continuous measures (eg. books per capita) only get a descriptive label.
 */
export type DigitalSupportFactorStatus = {
  status?: DigitalSupportStatus;
  label?: string;
};

export function getDigitalSupportFactorStatus(
  lang: LanguageData,
  factor: DigitalSupportFactor,
): DigitalSupportFactorStatus {
  switch (factor) {
    case DigitalSupportFactor.UnicodeEncoding: {
      const score = getDigitalSupportFactorScore(lang, factor);
      if (!Number.isFinite(score))
        return summarize(DigitalSupportStatus.Unknown, 'No writing system data');
      return getAvailabilityStatus(score);
    }

    case DigitalSupportFactor.BooksPublishedAnnually:
      if (lang.booksEst == null) return summarize(DigitalSupportStatus.Unknown, 'No data');
      return {
        label: `${lang.booksEst.toLocaleString(undefined, { maximumFractionDigits: 0 })} books a year`,
      };

    case DigitalSupportFactor.Wikipedia: {
      const wiki = getBestWikipedia(lang.wikipedias);
      if (!wiki) return summarize(DigitalSupportStatus.NotSupported, 'No Wikipedia');
      return { label: `${wiki.status} Wikipedia` };
    }

    case DigitalSupportFactor.CLDR: {
      const level = getCLDRCoverageLevel(lang);
      if (level === CLDRCoverageLevel.Unknown)
        return getCLDRCoverage(lang) != null
          ? summarize(DigitalSupportStatus.Unknown, 'Coverage level unknown')
          : summarize(DigitalSupportStatus.NotSupported, 'Not in CLDR');
      return {
        status: getAvailabilityStatus(getDigitalSupportFactorScore(lang, factor)).status,
        label: `${getCoverageLevelName(level)} coverage`,
      };
    }

    // Scored by whether (or how much of) the product or resource is available for the language
    case DigitalSupportFactor.Keyman:
    case DigitalSupportFactor.Gboard:
    case DigitalSupportFactor.Grammarly:
    case DigitalSupportFactor.QuillBot:
    case DigitalSupportFactor.LanguageTool:
    case DigitalSupportFactor.UDHR:
    case DigitalSupportFactor.ICU:
    case DigitalSupportFactor.GTranslate:
    case DigitalSupportFactor.MSTranslator:
    case DigitalSupportFactor.AzureSpeech:
    case DigitalSupportFactor.CohereTranscribe:
    case DigitalSupportFactor.GoogleSpeechRecognition:
    case DigitalSupportFactor.IBMWatson:
    case DigitalSupportFactor.Khaya:
    case DigitalSupportFactor.Vosk:
    case DigitalSupportFactor.Win11:
    case DigitalSupportFactor.macOS:
    case DigitalSupportFactor.iOS:
    case DigitalSupportFactor.Android:
    case DigitalSupportFactor.Facebook:
    case DigitalSupportFactor.Instagram:
    case DigitalSupportFactor.ClaudeSonnet:
      return getAvailabilityStatus(getDigitalSupportFactorScore(lang, factor));

    default:
      enforceExhaustiveSwitch(factor);
  }
}

/** Only the ends of the scale are definitive, anything in between is partial availability. */
function getAvailabilityStatus(score: number): DigitalSupportFactorStatus {
  if (!Number.isFinite(score)) return summarize(DigitalSupportStatus.Unknown);
  if (score >= 100) return summarize(DigitalSupportStatus.Supported);
  if (score <= 0) return summarize(DigitalSupportStatus.NotSupported);
  return summarize(DigitalSupportStatus.Partial);
}

function summarize(status: DigitalSupportStatus, label?: string): DigitalSupportFactorStatus {
  return { status, label: label ?? getDigitalSupportStatusLabel(status) };
}
