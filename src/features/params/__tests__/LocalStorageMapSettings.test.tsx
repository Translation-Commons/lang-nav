import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import useLocalStorageParams from '@features/params/LocalStorageParams';

// Each row: the setting, its default, another value, the key an earlier version stored it under,
// a value stored there, and what that value becomes.
const MAP_SETTINGS = [
  ['showBorders', false, true, 'showMapBorders', true, true],
  ['projection', 'flat', 'robinson', 'showMapAsGlobe', true, 'globe'],
  ['showCountryNames', true, false, 'showMapCountryNames', false, false],
] as const;

function loadPage() {
  return renderHook(() => useLocalStorageParams());
}

function readStoredMapSettings() {
  return JSON.parse(localStorage.getItem('mapSettings') ?? 'null');
}

describe('useLocalStorageParams map settings', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it.each(MAP_SETTINGS)('gives a first visit the default %s', (setting, initial) => {
    expect(loadPage().result.current.mapSettings[setting]).toBe(initial);
  });

  it.each(MAP_SETTINGS)('remembers a switched %s on the next page load', (setting, _, switched) => {
    const first = loadPage();
    act(() => first.result.current.setMapSettings({ [setting]: switched }));
    first.unmount();

    expect(loadPage().result.current.mapSettings[setting]).toBe(switched);
  });

  // The stored settings write their value on every page load, so a load must not overwrite a
  // choice an earlier visit saved.
  it.each(MAP_SETTINGS)(
    'keeps the %s an earlier visit saved, across more page loads',
    (setting, _initial, _switched, oldKey, oldValue, migrated) => {
      localStorage.setItem(oldKey, JSON.stringify(oldValue));
      loadPage().unmount();
      loadPage().unmount();

      expect(loadPage().result.current.mapSettings[setting]).toBe(migrated);
    },
  );

  // Private browsing can make every localStorage call throw. The spies go on localStorage itself:
  // in these tests its methods don't come from Storage.prototype.
  it.each(MAP_SETTINGS)(
    'gives the default %s and still switches it for the session when storage is blocked',
    (setting, initial, switched) => {
      vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
        throw new Error('SecurityError');
      });
      vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
        throw new Error('SecurityError');
      });
      const { result } = loadPage();
      expect(result.current.mapSettings[setting]).toBe(initial);

      act(() => result.current.setMapSettings({ [setting]: switched }));
      expect(result.current.mapSettings[setting]).toBe(switched);
    },
  );

  it('switches one setting without touching the others', () => {
    const { result } = loadPage();
    act(() => result.current.setMapSettings({ projection: 'robinson' }));

    expect(result.current.mapSettings).toEqual({
      showBorders: false,
      projection: 'robinson',
      showCountryNames: true,
    });
  });
});

describe('useLocalStorageParams map settings from an earlier version', () => {
  beforeEach(() => localStorage.clear());

  it('saves them as one object and leaves the old keys for a release', () => {
    localStorage.setItem('showMapBorders', 'true');
    localStorage.setItem('showMapAsGlobe', 'true');
    localStorage.setItem('showMapCountryNames', 'false');
    loadPage();

    expect(readStoredMapSettings()).toEqual({
      showBorders: true,
      projection: 'globe',
      showCountryNames: false,
    });
    expect(localStorage.getItem('showMapBorders')).toBe('true');
    expect(localStorage.getItem('showMapAsGlobe')).toBe('true');
    expect(localStorage.getItem('showMapCountryNames')).toBe('false');
  });

  it('migrates once, so a later switch wins over the old key', () => {
    localStorage.setItem('showMapBorders', 'true');
    const first = loadPage();
    act(() => first.result.current.setMapSettings({ showBorders: false }));
    first.unmount();

    expect(loadPage().result.current.mapSettings.showBorders).toBe(false);
  });

  it('gives the default for an old key it cannot read', () => {
    localStorage.setItem('showMapBorders', 'not json');
    localStorage.setItem('showMapCountryNames', '"no"');

    expect(loadPage().result.current.mapSettings).toEqual({
      showBorders: false,
      projection: 'flat',
      showCountryNames: true,
    });
  });
});

describe('useLocalStorageParams stored map settings object', () => {
  beforeEach(() => localStorage.clear());

  // A setting added in a later release isn't in objects saved before it.
  it('fills a missing setting with its default', () => {
    localStorage.setItem('mapSettings', JSON.stringify({ showBorders: true }));

    expect(loadPage().result.current.mapSettings).toEqual({
      showBorders: true,
      projection: 'flat',
      showCountryNames: true,
    });
  });

  it.each(['null', '"globe"', '[true]', '{"projection":"mercator"}'])(
    'falls back to the defaults for a stored %s',
    (stored) => {
      localStorage.setItem('mapSettings', stored);

      expect(loadPage().result.current.mapSettings).toEqual({
        showBorders: false,
        projection: 'flat',
        showCountryNames: true,
      });
    },
  );

  it('picks up a switch made in another tab, filling in what that tab left out', () => {
    const { result } = loadPage();
    act(() => {
      const newValue = JSON.stringify({ projection: 'globe' });
      localStorage.setItem('mapSettings', newValue);
      // In these tests localStorage isn't jsdom's Storage, which the event's constructor insists on.
      const event = new StorageEvent('storage', { key: 'mapSettings', newValue });
      Object.defineProperty(event, 'storageArea', { value: localStorage });
      window.dispatchEvent(event);
    });

    expect(result.current.mapSettings).toEqual({
      showBorders: false,
      projection: 'globe',
      showCountryNames: true,
    });
  });

  it('prefers the stored object over the old keys', () => {
    localStorage.setItem('mapSettings', JSON.stringify({ showBorders: false }));
    localStorage.setItem('showMapBorders', 'true');

    expect(loadPage().result.current.mapSettings.showBorders).toBe(false);
  });

  it('keeps a setting from a stored object missing it when another one switches', () => {
    localStorage.setItem('mapSettings', JSON.stringify({ showCountryNames: false }));
    const { result } = loadPage();
    act(() => result.current.setMapSettings({ showBorders: true }));

    expect(readStoredMapSettings()).toEqual({
      showBorders: true,
      projection: 'flat',
      showCountryNames: false,
    });
  });
});
