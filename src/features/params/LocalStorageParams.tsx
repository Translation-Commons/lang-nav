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

  setLocaleSeparator: (value: LocaleSeparator) => void;
  setLanguageCodeFormat: (value: LanguageCodeFormat) => void;
  setShowNewMap: (value: boolean) => void;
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
  const params = useMemo(
    () => ({
      localeSeparator,
      setLocaleSeparator,
      brightness,
      languageCodeFormat,
      setLanguageCodeFormat,
      showNewMap,
      setShowNewMap,
    }),
    [
      localeSeparator,
      setLocaleSeparator,
      brightness,
      languageCodeFormat,
      setLanguageCodeFormat,
      showNewMap,
      setShowNewMap,
    ],
  );

  return params;
};

export default useLocalStorageParams;
