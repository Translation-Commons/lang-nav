import { renderHook } from '@testing-library/react';
import { describe, expect, it, Mock, vi } from 'vitest';

import useCountryNamesToggle from '@features/map/maplibre/labels/useCountryNamesToggle';
import type { PageParamsContextState } from '@features/params/PageParamsContext';
import usePageParams from '@features/params/usePageParams';
import { DEFAULT_MAP_SETTINGS } from '@features/params/useStoredMapSettings';
import Field from '@features/transforms/fields/Field';

import { EntityType } from '@entities/types/EntityTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

function renderToggle(
  isAllowedOnThisMap: boolean,
  {
    params = {},
    showCountryNames = true,
  }: { params?: Partial<PageParamsContextState>; showCountryNames?: boolean } = {},
) {
  const setMapSettings = vi.fn();
  (usePageParams as Mock).mockReturnValue(
    createMockUsePageParams({
      mapSettings: { ...DEFAULT_MAP_SETTINGS, showCountryNames },
      setMapSettings,
      ...params,
    }),
  );
  const { result } = renderHook(() => useCountryNamesToggle(isAllowedOnThisMap));
  return { toggle: result.current, setMapSettings };
}

describe('useCountryNamesToggle', () => {
  it('is not offered on a map that does not allow names', () => {
    const { toggle } = renderToggle(false, { showCountryNames: true });
    expect(toggle.isAvailable).toBe(false);
    expect(toggle.isShown).toBe(false);
  });

  // The dots already carry the same names there.
  it('is not offered on a map of territories labelled by name', () => {
    const { toggle } = renderToggle(true, {
      params: { entType: EntityType.Territory, fieldFocus: Field.Name },
      showCountryNames: true,
    });
    expect(toggle.isAvailable).toBe(false);
    expect(toggle.isShown).toBe(false);
  });

  it.each([
    ['territories labelled by code', EntityType.Territory, Field.Code],
    ['languages labelled by name', EntityType.Language, Field.Name],
  ])('is offered on a map of %s', (_, entType, fieldFocus) => {
    expect(renderToggle(true, { params: { entType, fieldFocus } }).toggle.isAvailable).toBe(true);
  });

  it.each([true, false])('shows the names when the stored choice is %s', (showCountryNames) => {
    expect(renderToggle(true, { showCountryNames }).toggle.isShown).toBe(showCountryNames);
  });

  it.each([true, false])('flips a stored choice of %s', (showCountryNames) => {
    const { toggle, setMapSettings } = renderToggle(true, { showCountryNames });
    toggle.toggle();
    expect(setMapSettings).toHaveBeenCalledWith({ showCountryNames: !showCountryNames });
  });
});
