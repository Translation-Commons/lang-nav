import { useCallback, useMemo } from 'react';

import useStoredParams from './useStoredParams';

export const MAP_PROJECTIONS = ['flat', 'robinson', 'globe'] as const;
export type MapProjection = (typeof MAP_PROJECTIONS)[number];

export type MapSettings = {
  showBorders: boolean;
  projection: MapProjection;
  showCountryNames: boolean;
};

export const DEFAULT_MAP_SETTINGS: MapSettings = {
  // Off by default: languages cross borders, so the map shouldn't box them in by country.
  showBorders: false,
  projection: 'flat',
  showCountryNames: true,
};

// Each release stored the map settings its own way; these are the fields they used.
const OLD_KEYS = {
  showBorders: 'showMapBorders',
  showAsGlobe: 'showMapAsGlobe',
  showCountryNames: 'showMapCountryNames',
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isProjection(value: unknown): value is MapProjection {
  return MAP_PROJECTIONS.includes(value as MapProjection);
}

// Earlier releases stored the globe as on or off. Robinson rests on an experimental MapLibre API,
// so nobody is moved onto it.
function readProjection(fields: Record<string, unknown>): MapProjection {
  if (isProjection(fields.projection)) return fields.projection;
  return fields.showAsGlobe === true ? 'globe' : DEFAULT_MAP_SETTINGS.projection;
}

function readBoolean(value: unknown, initial: boolean): boolean {
  return typeof value === 'boolean' ? value : initial;
}

// Objects saved before a setting existed lack it, so each read fills in the defaults.
function withMapSettingDefaults(stored: unknown): MapSettings {
  const fields = isRecord(stored) ? stored : {};
  return {
    showBorders: readBoolean(fields.showBorders, DEFAULT_MAP_SETTINGS.showBorders),
    projection: readProjection(fields),
    showCountryNames: readBoolean(fields.showCountryNames, DEFAULT_MAP_SETTINGS.showCountryNames),
  };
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
