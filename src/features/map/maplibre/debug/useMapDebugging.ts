import type { GeoJSONSource, Map as MapLibreMap } from 'maplibre-gl';
import { useState } from 'react';

import { COUNTRIES_SOURCE_ID } from '@features/map/maplibre/mapLayerIds';
import type { MapName } from '@features/map/maplibre/useMapErrors';

declare global {
  interface Window {
    // The last map loaded, to try MapLibre calls from the console. Development builds only.
    __langNavMap?: MapLibreMap;
  }
}

// What the map knows that the dropped-entity log needs, and a console handle for development.
function useMapDebugging(mapName: MapName) {
  const [shapeIds, setShapeIds] = useState<Set<string>>();

  const onLoad = (map: MapLibreMap) => {
    if (import.meta.env.DEV) {
      window.__langNavMap = map;
      // The inner map can be removed and remade without this hook unmounting, after an error.
      map.once('remove', () => {
        if (window.__langNavMap === map) window.__langNavMap = undefined;
      });
    }
    const countries = map.getSource<GeoJSONSource>(COUNTRIES_SOURCE_ID);
    countries
      ?.getData()
      .then((data) => setShapeIds(getShapeIds(data)))
      .catch((error) => console.warn('[map]', mapName, 'could not read the country shapes', error));
  };

  return { shapeIds, onLoad };
}

function getShapeIds(data: GeoJSON.GeoJSON): Set<string> {
  const features = data.type === 'FeatureCollection' ? data.features : [];
  return new Set(
    features.map((feature) => feature.properties?.iso).filter((iso): iso is string => !!iso),
  );
}

export default useMapDebugging;
