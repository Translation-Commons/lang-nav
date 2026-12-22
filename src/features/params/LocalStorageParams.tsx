import { useMemo } from 'react';

import { LanguageCodeFormat } from '@entities/language/LanguageTypes';

import { PageBrightnessParams, usePageBrightness } from '@shared/hooks/usePageBrightness';

import useStoredMapSettings, { MapSettings } from './useStoredMapSettings';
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
  mapSettings: MapSettings;

  setLocaleSeparator: (value: LocaleSeparator) => void;
  setLanguageCodeFormat: (value: LanguageCodeFormat) => void;
  setShowNewMap: (value: boolean) => void;
  setMapSettings: (update: Partial<MapSettings>) => void;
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
  // Unticking brings back the old Robinson map, until the new map can draw Robinson. Not the old
  // 'showNewMap' key: every visit stored its old default of false there, chosen or not.
  const { value: showNewMap, setValue: setShowNewMap } = useStoredParams<boolean>(
    'showNewMapOnMapView',
    true,
    'local',
  );
  const { mapSettings, setMapSettings } = useStoredMapSettings();

  const params = useMemo(
    () => ({
      localeSeparator,
      setLocaleSeparator,
      brightness,
      languageCodeFormat,
      setLanguageCodeFormat,
      showNewMap,
      setShowNewMap,
      mapSettings,
      setMapSettings,
    }),
    [
      localeSeparator,
      setLocaleSeparator,
      brightness,
      languageCodeFormat,
      setLanguageCodeFormat,
      showNewMap,
      setShowNewMap,
      mapSettings,
      setMapSettings,
    ],
  );

  return params;
};

export default useLocalStorageParams;
