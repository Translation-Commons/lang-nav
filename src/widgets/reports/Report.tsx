import React from 'react';

import ContainErrorsAndSuspense from '@shared/containers/ContainErrorsAndSuspense';
import { useWhyDidYouUpdate } from '@shared/hooks/useWhyDidYouUpdate';
import enforceExhaustiveSwitch from '@shared/lib/enforceExhaustiveness';

import ReportID from './ReportID';

const reportComponentCache = new Map<
  ReportID | undefined,
  React.LazyExoticComponent<React.ComponentType>
>();

function lazyReport(
  reportID: ReportID | undefined,
  load: () => Promise<{ default: React.ComponentType }>,
): React.LazyExoticComponent<React.ComponentType> {
  let component = reportComponentCache.get(reportID);
  if (component == null) {
    component = React.lazy(load);
    reportComponentCache.set(reportID, component);
  }
  return component;
}

const Report: React.FC<{ reportID?: ReportID }> = ({ reportID }) => {
  // When reportID changes we need to re-render the specific report component
  // React.useEffect(() => {
  //   // This effect runs whenever reportID changes, forcing a re-render of the specific report component
  // }, [reportID]);
  const SpecificReport = getReportComponent(reportID);
  useWhyDidYouUpdate('Report', { reportID });
  // TODO something is causing this to re-render unnecessarily

  return (
    <ContainErrorsAndSuspense>
      <div className="text-sm">{<SpecificReport />}</div>
    </ContainErrorsAndSuspense>
  );
};

export function getReportComponent(
  reportID?: ReportID,
): React.LazyExoticComponent<React.ComponentType> {
  if (reportID == null) return lazyReport(reportID, () => import('./ReportSelector'));

  switch (reportID) {
    case ReportID.None:
    case ReportID.LivingOverview: // Not yet implemented
    case ReportID.LivingLanguagesBySpeakers: // Not yet implemented
      return lazyReport(reportID, () => import('./ReportSelector'));
    case ReportID.CensusCountries:
      return lazyReport(reportID, () => import('./ReportCensusCountries'));
    case ReportID.CensusInputTool:
      return lazyReport(reportID, () => import('./ReportCensusInputTool'));
    case ReportID.EntitiesMissingFields:
      return lazyReport(reportID, () => import('./ReportEntitiesMissingFields'));
    case ReportID.LanguagePaths:
      return lazyReport(reportID, () => import('./ReportLanguagePaths'));
    case ReportID.LanguagePlurals:
      return lazyReport(reportID, () => import('./ReportLanguagePlurals'));
    case ReportID.LanguageScopeIssues:
      return lazyReport(reportID, () => import('./ReportLanguageScopeIssues'));
    case ReportID.LanguageDescendants:
      return lazyReport(reportID, () => import('./ReportLanguageDescendants'));
    case ReportID.LanguagesWithAmbiguousNames:
      return lazyReport(reportID, () => import('./ReportLanguagesWithAmbiguousNames'));
    case ReportID.LanguagesDubious:
      return lazyReport(reportID, () => import('./ReportLanguagesDubious'));
    case ReportID.LocaleCitationCompleteness:
      return lazyReport(reportID, () => import('./ReportLocaleCitationCompleteness'));
    case ReportID.LocaleIndigeneity:
      return lazyReport(
        reportID,
        () => import('@entities/locale/localstatus/LocaleIndigeneityReport'),
      );
    case ReportID.LocalesPotential:
      return lazyReport(reportID, () => import('./ReportLocalesPotential'));
    case ReportID.LocalesLanguagesWithout:
      return lazyReport(reportID, () => import('./ReportLocalesLanguagesWithout'));
    case ReportID.WritingSystemsLanguagesWithout:
      return lazyReport(reportID, () => import('./ReportWritingSystemsLanguagesWithout'));
    case ReportID.VariantsAnnotationTool:
      return lazyReport(reportID, () => import('./ReportVariantsAnnotationTool'));
    case ReportID.CharacterInventory:
      return lazyReport(reportID, () => import('./ReportCharacterInventory'));
    case ReportID.LanguageUsage:
      return lazyReport(reportID, () => import('@entities/language/usage/LanguageUsageReport'));
    case ReportID.DigitalCoverage:
      return lazyReport(
        reportID,
        () => import('@widgets/dashboard/digitalReach/DigitalReachStory'),
      );
    case ReportID.DigitalScorecard:
      return lazyReport(
        reportID,
        () => import('@widgets/dashboard/digitalScorecard/DigitalSupportScorecard'),
      );
    case ReportID.VitalityFadingLights:
      return lazyReport(
        reportID,
        () => import('@widgets/dashboard/fallingSilent/FallingSilentDashboard'),
      );
    default:
      enforceExhaustiveSwitch(reportID);
  }
}

export default Report;
