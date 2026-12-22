import { useCallback, useMemo } from 'react';

import useStoredParams from './useStoredParams';

export type MapSettings = {
  showBorders: boolean;
  showAsGlobe: boolean;
  showCountryNames: boolean;
};

export const DEFAULT_MAP_SETTINGS: MapSettings = {
  // Off by default: languages cross borders, so the map shouldn't box them in by country.
  showBorders: false,
  showAsGlobe: false,
  showCountryNames: true,
};

const OLD_KEYS: Record<keyof MapSettings, string> = {
  showBorders: 'showMapBorders',
  showAsGlobe: 'showMapAsGlobe',
  showCountryNames: 'showMapCountryNames',
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Objects saved before a setting existed lack it, so each read fills in the defaults.
function withMapSettingDefaults(stored: unknown): MapSettings {
  const fields = isRecord(stored) ? stored : {};
  const entries = Object.entries(DEFAULT_MAP_SETTINGS).map(([name, initial]) => [
    name,
    typeof fields[name] === typeof initial ? fields[name] : initial,
  ]);
  return Object.fromEntries(entries) as MapSettings;
}

function readOldKey(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

// Only runs while 'mapSettings' isn't stored yet, so each browser migrates once. The old keys stay
// in storage, so going back to an earlier release keeps the user's choices.
function getMigratedMapSettings(): MapSettings {
  const oldEntries = Object.entries(OLD_KEYS).map(([name, key]) => [name, readOldKey(key)]);
  return withMapSettingDefaults(Object.fromEntries(oldEntries));
}

export default function useStoredMapSettings() {
  const { value: storedMapSettings, setValue: setStoredMapSettings } = useStoredParams<unknown>(
    'mapSettings',
    getMigratedMapSettings,
    'local',
  );
  const mapSettings = useMemo(() => withMapSettingDefaults(storedMapSettings), [storedMapSettings]);
  const setMapSettings = useCallback(
    (update: Partial<MapSettings>) =>
      setStoredMapSettings((previous: unknown) => ({
        ...withMapSettingDefaults(previous),
        ...update,
      })),
    [setStoredMapSettings],
  );
  return { mapSettings, setMapSettings };
}
