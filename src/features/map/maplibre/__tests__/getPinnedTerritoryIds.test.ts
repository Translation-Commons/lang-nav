import { describe, expect, it } from 'vitest';

import getPinnedTerritoryIds from '@features/map/maplibre/territories/getPinnedTerritoryIds';

import { makeLocale, makeTerritory } from './mapTestEntities';

const france = makeTerritory('FR');
const canada = makeTerritory('CA');
const frenchInFrance = makeLocale('fra_FR', france);
const frenchInCanada = makeLocale('fra_CA', canada);

describe('getPinnedTerritoryIds', () => {
  // The country shapes are keyed by country code, but locale pins are locale IDs.
  it('outlines the country of each pinned locale', () => {
    expect(getPinnedTerritoryIds(['fra_FR', 'fra_CA'], [frenchInFrance, frenchInCanada])).toEqual([
      'FR',
      'CA',
    ]);
  });

  it('keeps pinned territories as they are', () => {
    expect(getPinnedTerritoryIds(['FR'], [france, canada])).toEqual(['FR']);
  });

  it('drops pins that are not on the map', () => {
    expect(getPinnedTerritoryIds(['fra_BE'], [frenchInFrance])).toEqual([]);
  });

  it('drops a locale with no territory', () => {
    expect(getPinnedTerritoryIds(['fra'], [makeLocale('fra')])).toEqual([]);
  });

  it('gives nothing when nothing is pinned', () => {
    expect(getPinnedTerritoryIds([], [frenchInFrance])).toEqual([]);
  });
});
