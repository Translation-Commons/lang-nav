import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import useLocalStorageParams from '@features/params/LocalStorageParams';

describe('useLocalStorageParams showNewMap', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('starts on the new map', () => {
    const { result } = renderHook(() => useLocalStorageParams());
    expect(result.current.showNewMap).toBe(true);
  });

  it('starts on the new map for people who visited while the old map was the default', () => {
    localStorage.setItem('showNewMap', 'false');
    const { result } = renderHook(() => useLocalStorageParams());
    expect(result.current.showNewMap).toBe(true);
  });

  it('remembers going back to the old map across page loads', () => {
    const first = renderHook(() => useLocalStorageParams());
    act(() => first.result.current.setShowNewMap(false));
    first.unmount();

    const second = renderHook(() => useLocalStorageParams());
    expect(second.result.current.showNewMap).toBe(false);
  });

  // Private browsing can make every localStorage call throw.
  it('defaults to on and still switches for the session when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    const { result } = renderHook(() => useLocalStorageParams());
    expect(result.current.showNewMap).toBe(true);

    act(() => result.current.setShowNewMap(false));
    expect(result.current.showNewMap).toBe(false);
  });
});

// The returned params are memoized, so a setting missing from the memo's dependencies would keep
// returning its old value after a switch.
describe('useLocalStorageParams map settings after a switch', () => {
  beforeEach(() => localStorage.clear());

  it('returns the new showNewMap straight away', () => {
    const { result } = renderHook(() => useLocalStorageParams());
    const before = result.current;
    act(() => result.current.setShowNewMap(false));
    expect(result.current.showNewMap).toBe(false);
    expect(result.current).not.toBe(before);
  });

  it.each([
    ['showBorders', true],
    ['projection', 'robinson'],
    ['showCountryNames', false],
  ] as const)('returns the new map setting %s straight away', (setting, value) => {
    const { result } = renderHook(() => useLocalStorageParams());
    const before = result.current;
    act(() => result.current.setMapSettings({ [setting]: value }));
    expect(result.current.mapSettings[setting]).toBe(value);
    expect(result.current).not.toBe(before);
  });
});
