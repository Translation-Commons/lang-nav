import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import useLocalStorageParams from '@features/params/LocalStorageParams';

// Each row: the setting, the key an earlier version stored it under, and its default.
const MAP_SETTINGS = [
  ['showBorders', 'showMapBorders', false],
  ['showAsGlobe', 'showMapAsGlobe', false],
  ['showCountryNames', 'showMapCountryNames', true],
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

  it.each(MAP_SETTINGS)('gives a first visit the default %s', (setting, _oldKey, initial) => {
    expect(loadPage().result.current.mapSettings[setting]).toBe(initial);
  });

  it.each(MAP_SETTINGS)(
    'remembers a switched %s on the next page load',
    (setting, _oldKey, initial) => {
      const first = loadPage();
      act(() => first.result.current.setMapSettings({ [setting]: !initial }));
      first.unmount();

      expect(loadPage().result.current.mapSettings[setting]).toBe(!initial);
    },
  );

  // The stored settings write their value on every page load, so a load must not overwrite a
  // choice an earlier visit saved.
  it.each(MAP_SETTINGS)(
    'keeps the %s an earlier visit saved, across more page loads',
    (setting, oldKey, initial) => {
      localStorage.setItem(oldKey, JSON.stringify(!initial));
      loadPage().unmount();
      loadPage().unmount();

      expect(loadPage().result.current.mapSettings[setting]).toBe(!initial);
    },
  );

  // Private browsing can make every localStorage call throw. The spies go on localStorage itself:
  // in these tests its methods don't come from Storage.prototype.
  it.each(MAP_SETTINGS)(
    'gives the default %s and still switches it for the session when storage is blocked',
    (setting, _oldKey, initial) => {
      vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
        throw new Error('SecurityError');
      });
      vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
        throw new Error('SecurityError');
      });
      const { result } = loadPage();
      expect(result.current.mapSettings[setting]).toBe(initial);

      act(() => result.current.setMapSettings({ [setting]: !initial }));
      expect(result.current.mapSettings[setting]).toBe(!initial);
    },
  );

  it('switches one setting without touching the others', () => {
    const { result } = loadPage();
    act(() => result.current.setMapSettings({ showAsGlobe: true }));

    expect(result.current.mapSettings).toEqual({
      showBorders: false,
      showAsGlobe: true,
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
      showAsGlobe: true,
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
      showAsGlobe: false,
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
      showAsGlobe: false,
      showCountryNames: true,
    });
  });

  it.each(['null', '"globe"', '[true]', '{"showAsGlobe":"yes"}'])(
    'falls back to the defaults for a stored %s',
    (stored) => {
      localStorage.setItem('mapSettings', stored);

      expect(loadPage().result.current.mapSettings).toEqual({
        showBorders: false,
        showAsGlobe: false,
        showCountryNames: true,
      });
    },
  );

  it('picks up a switch made in another tab, filling in what that tab left out', () => {
    const { result } = loadPage();
    act(() => {
      const newValue = JSON.stringify({ showAsGlobe: true });
      localStorage.setItem('mapSettings', newValue);
      // In these tests localStorage isn't jsdom's Storage, which the event's constructor insists on.
      const event = new StorageEvent('storage', { key: 'mapSettings', newValue });
      Object.defineProperty(event, 'storageArea', { value: localStorage });
      window.dispatchEvent(event);
    });

    expect(result.current.mapSettings).toEqual({
      showBorders: false,
      showAsGlobe: true,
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
      showAsGlobe: false,
      showCountryNames: false,
    });
  });
});
