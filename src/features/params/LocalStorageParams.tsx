import { useMemo } from 'react';

import { LanguageCodeFormat } from '@entities/language/LanguageTypes';

import { PageBrightnessParams, usePageBrightness } from '@shared/hooks/usePageBrightness';

import useStoredParams from './useStoredParams';

export enum LocaleSeparator {
  Underscore = '_',
  Hyphen = '-',
}

export type LocalStorageParams = {
  localeSeparator: LocaleSeparator;
  brightness: PageBrightnessParams;
  languageCodeFormat: LanguageCodeFormat;
  showNewMap: boolean;
  showMapBorders: boolean;
  showMapAsGlobe: boolean;
  showMapCountryNames: boolean;

  setLocaleSeparator: (value: LocaleSeparator) => void;
  setLanguageCodeFormat: (value: LanguageCodeFormat) => void;
  setShowNewMap: (value: boolean) => void;
  setShowMapBorders: (value: boolean) => void;
  setShowMapAsGlobe: (value: boolean) => void;
  setShowMapCountryNames: (value: boolean) => void;
};

/** These parameters are saved in local storage and persist between sessions */
const useLocalStorageParams = (): LocalStorageParams => {
  const brightness = usePageBrightness();
  const { value: localeSeparator, setValue: setLocaleSeparator } = useStoredParams<LocaleSeparator>(
    'localeSeparator',
    LocaleSeparator.Underscore,
    'local',
  );
  const { value: languageCodeFormat, setValue: setLanguageCodeFormat } =
    useStoredParams<LanguageCodeFormat>('languageCodeFormat', LanguageCodeFormat.Unset, 'local');
  // The MapLibre map's beta opt-in on the map view, until it replaces the old map.
  const { value: showNewMap, setValue: setShowNewMap } = useStoredParams<boolean>(
    'showNewMap',
    false,
    'local',
  );
  // Off by default: languages cross borders, so the map shouldn't box them in by country.
  const { value: showMapBorders, setValue: setShowMapBorders } = useStoredParams<boolean>(
    'showMapBorders',
    false,
    'local',
  );
  const { value: showMapAsGlobe, setValue: setShowMapAsGlobe } = useStoredParams<boolean>(
    'showMapAsGlobe',
    false,
    'local',
  );
  const { value: showMapCountryNames, setValue: setShowMapCountryNames } = useStoredParams<boolean>(
    'showMapCountryNames',
    true,
    'local',
  );

  const params = useMemo(
    () => ({
      localeSeparator,
      setLocaleSeparator,
      brightness,
      languageCodeFormat,
      setLanguageCodeFormat,
      showNewMap,
      setShowNewMap,
      showMapBorders,
      setShowMapBorders,
      showMapAsGlobe,
      setShowMapAsGlobe,
      showMapCountryNames,
      setShowMapCountryNames,
    }),
    [
      localeSeparator,
      setLocaleSeparator,
      brightness,
      languageCodeFormat,
      setLanguageCodeFormat,
      showNewMap,
      setShowNewMap,
      showMapBorders,
      setShowMapBorders,
      showMapAsGlobe,
      setShowMapAsGlobe,
      showMapCountryNames,
      setShowMapCountryNames,
    ],
  );

  return params;
};

export default useLocalStorageParams;
