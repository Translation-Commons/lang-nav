import { renderHook } from '@testing-library/react';
import type { MapGeoJSONFeature } from 'maplibre-gl';
import { afterEach, beforeEach, describe, expect, it, Mock, vi } from 'vitest';

import DrawableData from '@features/map/DrawableData';
import { COUNTRIES_SOURCE_ID, DOTS_SOURCE_ID } from '@features/map/maplibre/mapLayerIds';
import useMapContent from '@features/map/maplibre/useMapContent';
import usePageParams from '@features/params/usePageParams';
import { ColoringFunctions } from '@features/transforms/coloring/useColors';
import Field from '@features/transforms/fields/Field';

import type { TerritoryData } from '@entities/territory/TerritoryTypes';
import { EntityType } from '@entities/types/EntityTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import {
  makeLanguage,
  makeLocale,
  makeTerritory,
  testThemeColors as colors,
} from './mapTestEntities';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));
// Like the real context, the same data object comes back on every render.
const dataContext: { territories: TerritoryData[] } = { territories: [] };
vi.mock('@features/data/context/useDataContext', () => ({ useDataContext: () => dataContext }));
// jsdom has no canvas to resolve colours with, so pass them through.
vi.mock('@features/map/maplibre/style/resolveCssColor', () => ({
  resolveCssColor: (color: string) => color,
}));

const coloringFunctions = {
  colorBy: Field.None,
  getColor: () => undefined,
} as unknown as ColoringFunctions;

function renderMapContent(entType: EntityType, drawableEntities: DrawableData[]) {
  (usePageParams as Mock).mockReturnValue(
    createMockUsePageParams({ entType, fieldFocus: Field.None }),
  );
  return renderHook(
    ({ themeColors }) =>
      useMapContent({
        drawableEntities,
        coloringFunctions,
        colors: themeColors,
        mapWidthPx: 720,
        sizeScalar: 1,
      }),
    { initialProps: { themeColors: colors } },
  );
}

const france = makeTerritory('FR', { latitude: 46, longitude: 2 });
const languages = [makeLanguage('fra', { latitude: 46, longitude: 2 })];

describe('useMapContent', () => {
  beforeEach(() => vi.clearAllMocks());

  it('builds a dot for each language and no territory shapes in the language view', () => {
    const { result } = renderMapContent(EntityType.Language, languages);
    expect(result.current.dots.features.map((dot) => dot.properties.id)).toEqual(['fra']);
    expect(result.current.showTerritories).toBe(false);
  });

  it('builds a dot for each locale, placed on its territory, in the locale view', () => {
    const { result } = renderMapContent(EntityType.Locale, [makeLocale('fra_FR', france)]);
    expect(result.current.dots.features[0].geometry.coordinates).toEqual([2, 46]);
  });

  it('shows territory shapes in the territory view', () => {
    const { result } = renderMapContent(EntityType.Territory, [france]);
    expect(result.current.showTerritories).toBe(true);
  });

  it('returns the same content when re-rendered with the same inputs', () => {
    const { result, rerender } = renderMapContent(EntityType.Language, languages);
    const first = result.current;

    rerender({ themeColors: colors });

    expect(result.current).toBe(first);
  });

  it("keeps the dots when the theme changes colours they don't use", () => {
    const { result, rerender } = renderMapContent(EntityType.Language, languages);
    const firstDots = result.current.dots;

    rerender({ themeColors: { ...colors, ocean: '#000000', text: '#ffffff' } });

    expect(result.current.dots).toBe(firstDots);
  });
});

function makeFeature(source: string, id: string) {
  return { source, id } as unknown as MapGeoJSONFeature;
}

describe('useMapContent getFeatureEntity', () => {
  beforeEach(() => (dataContext.territories = [france]));
  afterEach(() => (dataContext.territories = []));

  it('finds the language behind a dot', () => {
    const { result } = renderMapContent(EntityType.Language, languages);
    expect(result.current.getFeatureEntity(makeFeature(DOTS_SOURCE_ID, 'fra'))).toEqual({
      ent: languages[0],
      showData: true,
    });
  });

  it('finds the territory behind a country shape', () => {
    const { result } = renderMapContent(EntityType.Territory, [france]);
    expect(result.current.getFeatureEntity(makeFeature(COUNTRIES_SOURCE_ID, 'FR'))).toEqual({
      ent: france,
      showData: true,
    });
  });

  it('finds nothing for a dot that is no longer drawn', () => {
    const { result } = renderMapContent(EntityType.Language, languages);
    expect(result.current.getFeatureEntity(makeFeature(DOTS_SOURCE_ID, 'deu'))).toBeUndefined();
  });
});
