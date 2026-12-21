import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import useLocalStorageParams from '@features/params/LocalStorageParams';

// Each row: the setting, its setter, the key an earlier visit stored it under, and its default.
const MAP_SETTINGS = [
  ['showMapBorders', 'setShowMapBorders', 'showMapBorders', false],
  ['showMapAsGlobe', 'setShowMapAsGlobe', 'showMapAsGlobe', false],
  ['showMapCountryNames', 'setShowMapCountryNames', 'showMapCountryNames', true],
] as const;

function loadPage() {
  return renderHook(() => useLocalStorageParams());
}

describe('useLocalStorageParams map settings', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it.each(MAP_SETTINGS)('gives a first visit the default %s', (setting, _setter, _key, initial) => {
    expect(loadPage().result.current[setting]).toBe(initial);
  });

  it.each(MAP_SETTINGS)(
    'remembers a switched %s on the next page load',
    (setting, setter, _key, initial) => {
      const first = loadPage();
      act(() => first.result.current[setter](!initial));
      first.unmount();

      expect(loadPage().result.current[setting]).toBe(!initial);
    },
  );

  // The stored settings write their value on every page load, so a load must not overwrite a
  // choice an earlier visit saved.
  it.each(MAP_SETTINGS)(
    'keeps the %s an earlier visit saved, across more page loads',
    (setting, _setter, key, initial) => {
      localStorage.setItem(key, JSON.stringify(!initial));
      loadPage().unmount();
      loadPage().unmount();

      expect(loadPage().result.current[setting]).toBe(!initial);
    },
  );

  // Private browsing can make every localStorage call throw. The spies go on localStorage itself:
  // in these tests its methods don't come from Storage.prototype.
  it.each(MAP_SETTINGS)(
    'gives the default %s and still switches it for the session when storage is blocked',
    (setting, setter, _key, initial) => {
      vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
        throw new Error('SecurityError');
      });
      vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
        throw new Error('SecurityError');
      });
      const { result } = loadPage();
      expect(result.current[setting]).toBe(initial);

      act(() => result.current[setter](!initial));
      expect(result.current[setting]).toBe(!initial);
    },
  );

  it('switches one setting without touching the others', () => {
    const { result } = loadPage();
    act(() => result.current.setShowMapAsGlobe(true));

    expect(result.current.showMapBorders).toBe(false);
    expect(result.current.showMapCountryNames).toBe(true);
  });
});
