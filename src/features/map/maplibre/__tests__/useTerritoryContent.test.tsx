import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, Mock, vi } from 'vitest';

import { useDataContext } from '@features/data/context/useDataContext';
import useTerritoryContent from '@features/map/maplibre/territories/useTerritoryContent';
import usePageParams from '@features/params/usePageParams';

import { TerritoryScope } from '@entities/territory/TerritoryTypes';
import { EntityType } from '@entities/types/EntityTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import { makeTerritory, testThemeColors as colors } from './mapTestEntities';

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
