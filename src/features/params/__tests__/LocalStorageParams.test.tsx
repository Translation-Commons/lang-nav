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

describe('useLocalStorageParams showMapBorders', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('starts with the borders off', () => {
    const { result } = renderHook(() => useLocalStorageParams());
    expect(result.current.showMapBorders).toBe(false);
  });

  it('remembers the borders across page loads', () => {
    const first = renderHook(() => useLocalStorageParams());
    act(() => first.result.current.setShowMapBorders(true));
    first.unmount();

    const second = renderHook(() => useLocalStorageParams());
    expect(second.result.current.showMapBorders).toBe(true);
  });

  // Private browsing can make every localStorage call throw.
  it('defaults to off and still switches for the session when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    const { result } = renderHook(() => useLocalStorageParams());
    expect(result.current.showMapBorders).toBe(false);

    act(() => result.current.setShowMapBorders(true));
    expect(result.current.showMapBorders).toBe(true);
  });
});

describe('useLocalStorageParams showMapAsGlobe', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('starts on the flat map', () => {
    const { result } = renderHook(() => useLocalStorageParams());
    expect(result.current.showMapAsGlobe).toBe(false);
  });

  it('remembers the globe across page loads', () => {
    const first = renderHook(() => useLocalStorageParams());
    act(() => first.result.current.setShowMapAsGlobe(true));
    first.unmount();

    const second = renderHook(() => useLocalStorageParams());
    expect(second.result.current.showMapAsGlobe).toBe(true);
  });

  // Private browsing can make every localStorage call throw.
  it('defaults to flat and still switches for the session when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    const { result } = renderHook(() => useLocalStorageParams());
    expect(result.current.showMapAsGlobe).toBe(false);

    act(() => result.current.setShowMapAsGlobe(true));
    expect(result.current.showMapAsGlobe).toBe(true);
  });
});

// The returned params are memoized, so a setting missing from the memo's dependencies would keep
// returning its old value after a switch.
describe('useLocalStorageParams map settings after a switch', () => {
  beforeEach(() => localStorage.clear());

  it.each([
    ['showNewMap', 'setShowNewMap', false],
    ['showMapBorders', 'setShowMapBorders', true],
    ['showMapAsGlobe', 'setShowMapAsGlobe', true],
    ['showMapCountryNames', 'setShowMapCountryNames', false],
  ] as const)('returns the new %s straight away', (setting, setter, value) => {
    const { result } = renderHook(() => useLocalStorageParams());
    const before = result.current;
    act(() => result.current[setter](value));
    expect(result.current[setting]).toBe(value);
    expect(result.current).not.toBe(before);
  });
});

describe('useLocalStorageParams showMapCountryNames', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('starts with the country names on', () => {
    const { result } = renderHook(() => useLocalStorageParams());
    expect(result.current.showMapCountryNames).toBe(true);
  });

  it('remembers hiding the names across page loads', () => {
    const first = renderHook(() => useLocalStorageParams());
    act(() => first.result.current.setShowMapCountryNames(false));
    first.unmount();

    const second = renderHook(() => useLocalStorageParams());
    expect(second.result.current.showMapCountryNames).toBe(false);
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
    expect(result.current.showMapCountryNames).toBe(true);

    act(() => result.current.setShowMapCountryNames(false));
    expect(result.current.showMapCountryNames).toBe(false);
  });
});
