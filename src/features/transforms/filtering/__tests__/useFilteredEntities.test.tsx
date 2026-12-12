import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, Mock, vi } from 'vitest';

import { PageParams } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';
import Field from '@features/transforms/fields/Field';
import { SortBehavior } from '@features/transforms/sorting/SortTypes';

import { LanguageScope } from '@entities/language/LanguageTypes';
import { LanguageISOStatus } from '@entities/language/vitality/VitalityTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import useFilteredEntities from '../useFilteredEntities';

import { getMockLanguages } from './mockLanguagesForFilterTest.test';

// Mock hooks
vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

const languages = getMockLanguages();

vi.mock('@features/data/context/useDataContext', () => ({
  // Languages: [ine, eng, spa, fra, deu, ita, zho]
  useDataContext: vi.fn(() => ({ languages })),
}));

// Helper to get hook result
function getHookResult(
  params: {
    useScope?: boolean;
    useSubstring?: boolean;
    useTerritory?: boolean;
    useVitality?: boolean;
  } = {},
) {
  const res = renderHook(() => useFilteredEntities(params));
  return res.result.current;
}

describe('useFilteredEntities', () => {
  const setupMockParams = (overrides: Partial<PageParams> = {}) => {
    const mockUsePageParams = createMockUsePageParams(overrides);
    (usePageParams as Mock).mockReturnValue(mockUsePageParams);
  };

  beforeEach(() => {
    vi.clearAllMocks();
    setupMockParams();
  });

  it('returns default items when no filters are active', () => {
    const { filteredEntities } = getHookResult({});
    expect(filteredEntities.map((ent) => ent.ID)).toEqual([
      // 'ine', // Indo-European family not included since its filtered out as family by default
      'eng',
      'spa',
      'fra',
      'deu',
      'ita',
      'rus',
      'epo',
      'zho',
    ]);
  });

  it('keeps pinned entities visible even when the active scope filter excludes them', () => {
    setupMockParams({ pinned: ['ine'] });
    const { filteredEntities } = getHookResult({});

    expect(filteredEntities.map((ent) => ent.ID)).toContain('ine');
  });

  it('uses inputEnts as the entity set to filter', () => {
    const inputEnts = languages.filter((ent) => ['eng', 'spa'].includes(ent.ID));
    const { result } = renderHook(() => useFilteredEntities({ inputEnts }));

    expect(result.current.allEntities).toEqual(inputEnts);
    expect(result.current.filteredEntities.map((ent) => ent.ID)).toEqual(['eng', 'spa']);
  });

  it('filters by searchString', () => {
    setupMockParams({
      languageScopes: [], // allow all languoids including Indo-European family
      searchString: 'i', // I matches ine, ita
    });
    const { filteredEntities } = getHookResult({});
    expect(filteredEntities.map((ent) => ent.ID)).toEqual(['ine', 'ita']);
  });

  it('filters by vitality value', () => {
    setupMockParams({ isoStatus: [LanguageISOStatus.Living] });
    const { filteredEntities } = getHookResult({});
    expect(filteredEntities.map((ent) => ent.ID)).toEqual(['eng', 'spa']);
  });

  it('filters by territory', () => {
    setupMockParams({ territoryFilter: 'US' });
    const { filteredEntities } = getHookResult({});
    expect(filteredEntities.map((ent) => ent.ID)).toEqual(['eng', 'spa', 'fra', 'rus', 'epo']);
  });

  it('allows composite filters (territory + vitality)', () => {
    setupMockParams({ territoryFilter: 'US', isoStatus: [LanguageISOStatus.Living] });
    const { filteredEntities } = getHookResult({});
    expect(filteredEntities.map((ent) => ent.ID)).toEqual(['eng', 'spa']);
  });

  it('can change the language scope filter', () => {
    setupMockParams({ languageScopes: [LanguageScope.Macrolanguage] });
    const { filteredEntities } = getHookResult({});
    expect(filteredEntities.map((ent) => ent.ID)).toEqual(['zho']);
  });

  it("if we don't want to filter by scope, it will allow the language family (ine) even though the page param wouldn't normally allow it", () => {
    const { filteredEntities } = getHookResult({ useScope: false });
    expect(filteredEntities.map((ent) => ent.ID)).toEqual([
      'ine', // usually filtered out as family
      'gem',
      'eng',
      'spa',
      'fra',
      'deu',
      'ita',
      'rus',
      'epo',
      'zho',
    ]);
  });

  it('treats empty languageScopes as "any languoid" allowing languoid items through', () => {
    setupMockParams({ languageScopes: [] });
    const { filteredEntities } = getHookResult({});
    expect(filteredEntities.map((ent) => ent.ID)).toEqual([
      'ine',
      'gem',
      'eng',
      'spa',
      'fra',
      'deu',
      'ita',
      'rus',
      'epo',
      'zho',
    ]);
  });

  it('returns sorted items', () => {
    setupMockParams({ sortBy: Field.Name, sortBehavior: SortBehavior.Reverse });
    const { filteredEntities } = getHookResult({});
    expect(filteredEntities.map((ent) => ent.ID)).toEqual([
      'spa', // Spanish
      'rus', // Russian
      'ita', // Italian
      'deu', // German
      // 'ine', // Indo-European not included since its filtered out as family
      'fra', // French
      'epo', // Esperanto
      'eng', // English
      'zho', // Chinese
    ]);
  });
});
