import computeFineGrainedLanguageScope from '../compute/computeFineGrainedLanguageScope';
import computeLanguageFamiliesModality from '../compute/computeLanguageFamiliesModality';
import { computeLocalesPopulationFromCensuses } from '../compute/computeLocalesPopulationFromCensuses';
import { computeContainedTerritoryStats } from '../compute/computeTerritoryStats';
import { addCensusData } from '../connect/connectCensuses';
import { DataGetters } from '../context/useDataContext';

import { CoreDataArrays } from './CoreData';
import {
  loadGlottologEndangerment,
  loadUnescoEndangerment,
} from './extra_entities/EndangermentData';
import { loadCensusData } from './extra_entities/loadCensusData';
import { loadBooksPublished } from './supplemental/loadBooksPublished';
import { loadCountryCoordinates } from './supplemental/loadCountryCoordinates';
import { loadECRML } from './supplemental/loadECRML';
import { loadIndigeneity } from './supplemental/loadIndigeneity';
import { loadLandArea } from './supplemental/loadLandArea';
import { loadLangTags } from './supplemental/loadLangTags';
import { loadLanguageNamesFrench } from './supplemental/loadLanguageNamesFrench';
import { loadLanguageScopeOverrides } from './supplemental/loadLanguageScopeOverrides';
import { loadLanguageUse } from './supplemental/loadLanguageUse';
import { loadMetaPlatforms } from './supplemental/loadMetaPlatforms';
import { loadPhonemeInventoryOverlap } from './supplemental/loadPhonemeInventoryOverlap';
import { loadTechnologySupport } from './supplemental/loadTechnologySupport';
import { loadTerritoryGDPLiteracy } from './supplemental/loadTerritoryGDPLiteracy';
import { loadTerritoryNames } from './supplemental/loadTerritoryNames';
import { loadUDHR } from './supplemental/loadUDHR';
import { loadVariantAnnotations } from './supplemental/loadVariantAnnotations';
import { getLanguageCountsFromCLDR, loadCLDRCoverage } from './supplemental/UnicodeData';
import { loadAndApplyWikipediaData } from './supplemental/WikipediaData';

/**
 * Get more data that is not necessary for the initial page load
 */
export async function loadSupplementalData(
  dataContext: CoreDataArrays & DataGetters,
): Promise<void> {
  if (dataContext.locales.length == 0) {
    return; // won't load anything while data is empty
  }

  // Load multiple supplemental data sources in parallel, these changes will modify entities
  // but they should not modify the same fields.
  await Promise.all([
    loadCLDRCoverage(dataContext.getCLDRLanguage),
    loadTerritoryGDPLiteracy(dataContext.getTerritory),
    loadCountryCoordinates(dataContext.getTerritory),
    loadAndApplyWikipediaData(dataContext),
    loadLandArea(dataContext.getTerritory),
    loadTerritoryNames(dataContext.getTerritory),
    loadLanguageNamesFrench(dataContext.getLanguage),
    loadIndigeneity(dataContext.getLanguage),
    loadECRML(dataContext.getLanguage),
    loadTechnologySupport(dataContext),
    loadPhonemeInventoryOverlap(dataContext.getLanguage),
    loadMetaPlatforms(dataContext),
    loadUDHR(dataContext.getLanguage),
    loadVariantAnnotations(dataContext.getVariant, dataContext.getLanguage),
    loadLangTags(dataContext.getLanguage),
    loadLanguageScopeOverrides(dataContext.getLanguage),
    loadGlottologEndangerment(dataContext.getLanguage),
    loadUnescoEndangerment(dataContext.getLanguage),
    loadBooksPublished(dataContext.getLanguage),
    loadLanguageUse(dataContext.getLanguage),
  ]);

  const censusImports = await loadCensusData();
  censusImports.forEach((censusImport) => {
    if (censusImport != null) {
      addCensusData(
        dataContext.getLanguage,
        dataContext.getLocale,
        dataContext.getTerritory,
        dataContext.censuses,
        censusImport,
        dataContext.organizations,
      );
    }
  });
  const cldrCensuses = getLanguageCountsFromCLDR(dataContext);
  addCensusData(
    dataContext.getLanguage,
    dataContext.getLocale,
    dataContext.getTerritory,
    dataContext.censuses,
    {
      censuses: cldrCensuses,
      languageNames: {},
      warnings: [],
    },
    dataContext.organizations,
  );

  // After loading all supplemental data, recompute derived stats
  // 001 is the UN code for the World
  computeContainedTerritoryStats(dataContext.getTerritory('001'));
  computeLocalesPopulationFromCensuses(dataContext.locales);
  // Some more population computations moved to updatePopulations
  computeLanguageFamiliesModality(dataContext.languages);
  computeFineGrainedLanguageScope(dataContext.languages);
}
