import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import useLocalStorageParams from '@features/params/LocalStorageParams';

function loadPage() {
  return renderHook(() => useLocalStorageParams());
}

function storeMapSettings(settings: object) {
  localStorage.setItem('mapSettings', JSON.stringify(settings));
}

// The release before this one stored the globe as an on/off `showAsGlobe` inside mapSettings.
describe('useLocalStorageParams map projection from the globe setting', () => {
  beforeEach(() => localStorage.clear());

  it.each([
    [true, 'globe'],
    [false, 'flat'],
  ] as const)('turns a stored showAsGlobe %s into the %s projection', (showAsGlobe, projection) => {
    storeMapSettings({ showBorders: true, showAsGlobe, showCountryNames: false });

    expect(loadPage().result.current.mapSettings).toEqual({
      showBorders: true,
      projection,
      showCountryNames: false,
    });
  });

  it('prefers a stored projection over showAsGlobe', () => {
    storeMapSettings({ projection: 'robinson', showAsGlobe: true });

    expect(loadPage().result.current.mapSettings.projection).toBe('robinson');
  });

  it.each(['mercator', 42, null])(
    'reads an unknown projection %s from showAsGlobe, or flat',
    (projection) => {
      storeMapSettings({ projection, showAsGlobe: true });
      expect(loadPage().result.current.mapSettings.projection).toBe('globe');

      localStorage.clear();
      storeMapSettings({ projection });
      expect(loadPage().result.current.mapSettings.projection).toBe('flat');
    },
  );

  it('ignores a showAsGlobe that is not on or off', () => {
    storeMapSettings({ showAsGlobe: 'yes' });

    expect(loadPage().result.current.mapSettings.projection).toBe('flat');
  });

  // Robinson rests on an experimental MapLibre API, so nobody is moved onto it.
  it('never migrates anyone to Robinson', () => {
    localStorage.setItem('showMapAsGlobe', 'true');
    expect(loadPage().result.current.mapSettings.projection).toBe('globe');

    localStorage.clear();
    localStorage.setItem('showMapAsGlobe', '"robinson"');
    expect(loadPage().result.current.mapSettings.projection).toBe('flat');
  });

  // Going back to the earlier release keeps the globe until a setting changes here.
  it('leaves the stored object as it was until a setting changes', () => {
    const earlier = JSON.stringify({
      showBorders: true,
      showAsGlobe: true,
      showCountryNames: true,
    });
    localStorage.setItem('mapSettings', earlier);
    loadPage().unmount();

    expect(localStorage.getItem('mapSettings')).toBe(earlier);
  });

  it('stores the projection, without showAsGlobe, once a setting changes', () => {
    storeMapSettings({ showBorders: false, showAsGlobe: true, showCountryNames: true });
    const { result } = loadPage();
    act(() => result.current.setMapSettings({ showBorders: true }));

    expect(JSON.parse(localStorage.getItem('mapSettings') ?? 'null')).toEqual({
      showBorders: true,
      projection: 'globe',
      showCountryNames: true,
    });
  });
});
