import { renderHook } from '@testing-library/react';
import { describe, expect, it, Mock, vi } from 'vitest';

import useCountryNamesToggle from '@features/map/maplibre/labels/useCountryNamesToggle';
import type { PageParamsContextState } from '@features/params/PageParamsContext';
import usePageParams from '@features/params/usePageParams';
import Field from '@features/transforms/fields/Field';

import { EntityType } from '@entities/types/EntityTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

function renderToggle(isAllowedOnThisMap: boolean, params: Partial<PageParamsContextState> = {}) {
  const setShowMapCountryNames = vi.fn();
  (usePageParams as Mock).mockReturnValue(
    createMockUsePageParams({ setShowMapCountryNames, ...params }),
  );
  const { result } = renderHook(() => useCountryNamesToggle(isAllowedOnThisMap));
  return { toggle: result.current, setShowMapCountryNames };
}

describe('useCountryNamesToggle', () => {
  it('is not offered on a map that does not allow names', () => {
    const { toggle } = renderToggle(false, { showMapCountryNames: true });
    expect(toggle.isAvailable).toBe(false);
    expect(toggle.isShown).toBe(false);
  });

  // The dots already carry the same names there.
  it('is not offered on a map of territories labelled by name', () => {
    const { toggle } = renderToggle(true, {
      entType: EntityType.Territory,
      fieldFocus: Field.Name,
      showMapCountryNames: true,
    });
    expect(toggle.isAvailable).toBe(false);
    expect(toggle.isShown).toBe(false);
  });

  it.each([
    ['territories labelled by code', EntityType.Territory, Field.Code],
    ['languages labelled by name', EntityType.Language, Field.Name],
  ])('is offered on a map of %s', (_, entType, fieldFocus) => {
    expect(renderToggle(true, { entType, fieldFocus }).toggle.isAvailable).toBe(true);
  });

  it.each([true, false])('shows the names when the stored choice is %s', (showMapCountryNames) => {
    expect(renderToggle(true, { showMapCountryNames }).toggle.isShown).toBe(showMapCountryNames);
  });

  it.each([true, false])('flips a stored choice of %s', (showMapCountryNames) => {
    const { toggle, setShowMapCountryNames } = renderToggle(true, { showMapCountryNames });
    toggle.toggle();
    expect(setShowMapCountryNames).toHaveBeenCalledWith(!showMapCountryNames);
  });
});
