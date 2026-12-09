import { OfficialStatus } from '@entities/locale/LocaleTypes';

import { LanguageData } from '../LanguageTypes';
import { LanguageISOStatus } from '../vitality/VitalityTypes';

import LanguageUse from './LanguageUse';

function getPredictedLanguageUsage(lang: LanguageData): LanguageUse {
  const bestOfficialStatus = getBestOfficialStatus(lang);

  if (lang.ISO.status === LanguageISOStatus.Constructed) return LanguageUse.Constructed;

  if (bestOfficialStatus === OfficialStatus.Official) return LanguageUse.Standard;
  if (bestOfficialStatus === OfficialStatus.OfficialRegionally) return LanguageUse.Institutional;
  if (bestOfficialStatus === OfficialStatus.Recognized) return LanguageUse.Vernacular;

  if (lang.booksEst && lang.booksEst * 1_000_000 > (lang.pop.overall ?? 0))
    return LanguageUse.Institutional;
  if (lang.booksEst) return LanguageUse.Vernacular;

  if (lang.pop.overall && lang.pop.overall > 100) return LanguageUse.Vernacular;
  if (lang.pop.overall) return LanguageUse.Heritage;

  if (lang.ISO.status === LanguageISOStatus.Historical) return LanguageUse.Archival;
  if (lang.ISO.status === LanguageISOStatus.Extinct) return LanguageUse.Archival;

  return LanguageUse.Undetermined;
}
export function getBestOfficialStatus(
  lang: LanguageData,
):
  | OfficialStatus.Official
  | OfficialStatus.OfficialRegionally
  | OfficialStatus.Recognized
  | undefined {
  if (
    lang.locales.some(
      (locale) =>
        locale.officialStatus === OfficialStatus.Official ||
        locale.officialStatus === OfficialStatus.DeFactoOfficial,
    )
  ) {
    return OfficialStatus.Official;
  }
  if (lang.locales.some((locale) => locale.officialStatus === OfficialStatus.OfficialRegionally)) {
    return OfficialStatus.OfficialRegionally;
  }
  if (
    lang.locales.some(
      (locale) =>
        locale.officialStatus === OfficialStatus.Recognized ||
        locale.officialStatus === OfficialStatus.RecognizedRegionally,
    )
  ) {
    return OfficialStatus.Recognized;
  }
  return undefined;
}

export default getPredictedLanguageUsage;
