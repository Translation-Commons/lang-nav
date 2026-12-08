import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, Mock, vi } from 'vitest';

import { useDataContext } from '@features/data/context/useDataContext';
import useTerritoryContent from '@features/map/maplibre/territories/useTerritoryContent';
import usePageParams from '@features/params/usePageParams';

import { TerritoryScope } from '@entities/territory/TerritoryTypes';
import { EntityType } from '@entities/types/EntityTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import { makeLocale, makeTerritory, testThemeColors as colors } from './mapTestEntities';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));
vi.mock('@features/data/context/useDataContext', () => ({ useDataContext: vi.fn() }));
// jsdom has no canvas to resolve colours with, so pass them through.
vi.mock('@features/map/maplibre/style/resolveCssColor', () => ({
  resolveCssColor: (color: string) => color,
}));

const france = makeTerritory('FR');
const africa = makeTerritory('002', { scope: TerritoryScope.Continent });

describe('useTerritoryContent', () => {
  beforeEach(() => {
    (usePageParams as Mock).mockReturnValue(
      createMockUsePageParams({ entType: EntityType.Territory }),
    );
    (useDataContext as Mock).mockReturnValue({ territories: [france, africa] });
  });

  it('paints countries in the results', () => {
    const { result } = renderHook(() =>
      useTerritoryContent({ drawableEntities: [france], getColor: null, colors }),
    );
    expect(result.current.territoryFill.color).toEqual([
      'match',
      ['get', 'iso'],
      'FR',
      colors.primary,
      colors.land,
    ]);
  });

  it('leaves out regions, which have no shape, without throwing', () => {
    const { result } = renderHook(() =>
      useTerritoryContent({ drawableEntities: [france, africa], getColor: null, colors }),
    );
    expect(result.current.territoryIds).toEqual(['FR']);
    expect(JSON.stringify(result.current.territoryFill.color)).not.toContain('002');
  });

  it('leaves every country the land colour before territory data has loaded', () => {
    (useDataContext as Mock).mockReturnValue({ territories: [] });
    const { result } = renderHook(() =>
      useTerritoryContent({ drawableEntities: [france], getColor: null, colors }),
    );
    expect(result.current.territoryFill).toEqual({ color: colors.land, opacity: 0.8 });
  });
});

describe('useTerritoryContent getTerritoryEntity', () => {
  const germany = makeTerritory('DE');
  const frenchInFrance = makeLocale('fra_FR', france);

  function renderLookup(entType: EntityType) {
    (usePageParams as Mock).mockReturnValue(createMockUsePageParams({ entType }));
    (useDataContext as Mock).mockReturnValue({ territories: [france, germany, africa] });
    const drawableEntities = entType === EntityType.Locale ? [frenchInFrance] : [france];
    const { result } = renderHook(() =>
      useTerritoryContent({ drawableEntities, getColor: null, colors }),
    );
    return result.current.getTerritoryEntity;
  }

  it('gives the locale drawn on a country in the locale view', () => {
    expect(renderLookup(EntityType.Locale)('FR')).toEqual({ ent: frenchInFrance, showData: true });
  });

  it('gives the bare country, without data, when no locale is drawn there', () => {
    expect(renderLookup(EntityType.Locale)('DE')).toEqual({ ent: germany, showData: false });
  });

  it('gives the country itself in the territory view', () => {
    expect(renderLookup(EntityType.Territory)('FR')).toEqual({ ent: france, showData: true });
  });

  it('gives a country outside the results, with its data, in the territory view', () => {
    expect(renderLookup(EntityType.Territory)('DE')).toEqual({ ent: germany, showData: true });
  });

  it('colours no country for a locale that has no territory', () => {
    (usePageParams as Mock).mockReturnValue(
      createMockUsePageParams({ entType: EntityType.Locale }),
    );
    (useDataContext as Mock).mockReturnValue({ territories: [france] });
    const { result } = renderHook(() =>
      useTerritoryContent({ drawableEntities: [makeLocale('fra_XX')], getColor: null, colors }),
    );
    expect(JSON.stringify(result.current.territoryFill.color)).not.toContain('FR');
    expect(result.current.getTerritoryEntity('FR')).toEqual({ ent: france, showData: false });
  });

  // The Siachen Glacier shape has an empty iso, and other shapes may have no territory row.
  it('gives nothing for a shape with no known territory', () => {
    const getTerritoryEntity = renderLookup(EntityType.Territory);
    expect(getTerritoryEntity('')).toBeUndefined();
    expect(getTerritoryEntity('XX')).toBeUndefined();
  });
});
