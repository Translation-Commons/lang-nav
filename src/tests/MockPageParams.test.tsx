import { describe, expect, it, vi } from 'vitest';

import { LocaleSeparator } from '@features/params/LocalStorageParams';
import { PageParamsContextState } from '@features/params/PageParamsContext';
import { PageParams, View } from '@features/params/PageParamTypes';
import { getDefaultParams } from '@features/params/Profiles';
import Field from '@features/transforms/fields/Field';

import { LanguageCodeFormat } from '@entities/language/LanguageTypes';
import { EntityType } from '@entities/types/EntityTypes';

const mockUpdatePageParams = vi.fn();

export const createMockUsePageParams = (
  overrides: Partial<PageParamsContextState> = {},
): PageParamsContextState => {
  return {
    ...getDefaultParams(),
    updatePageParams: mockUpdatePageParams,
    brightness: { preference: 'light', setPreference: () => {}, pageBrightness: 'light' },
    paramsLevel: 'global',
    localeSeparator: LocaleSeparator.Underscore,
    languageCodeFormat: LanguageCodeFormat.Unset,
    setLocaleSeparator: () => {},
    setLanguageCodeFormat: () => {},
    showNewMap: false,
    setShowNewMap: () => {},
    showMapBorders: false,
    setShowMapBorders: () => {},
    showMapAsGlobe: false,
    setShowMapAsGlobe: () => {},
    showMapCountryNames: true,
    setShowMapCountryNames: () => {},
    ...overrides,
  };
};

describe('createMockUsePageParams', () => {
  it('creates a mock PageParamsContextState with default values', () => {
    const mockParams = createMockUsePageParams();

    expect(mockParams.sortBy).toBe(Field.Population);
    expect(mockParams.entType).toBe(EntityType.Language);
    expect(mockParams.view).toBe(View.CardList);
  });

  it('overrides default values when provided', () => {
    const overrides: Partial<PageParams> = {
      sortBy: Field.Name,
      entType: EntityType.Locale,
      limit: 25,
    };
    const mockParams = createMockUsePageParams(overrides);

    expect(mockParams.sortBy).toBe(Field.Name);
    expect(mockParams.entType).toBe(EntityType.Locale);
    expect(mockParams.limit).toBe(25);
  });
});
