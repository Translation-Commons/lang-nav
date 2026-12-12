import type { StyleSpecification } from 'maplibre-gl';

import {
  BORDERS_LAYER_ID,
  COUNTRIES_SOURCE_ID,
  LAND_LAYER_ID,
  OVERLAYS_START_LAYER_ID,
} from '@features/map/maplibre/mapLayerIds';
import type { MapThemeColors } from '@features/map/maplibre/style/useMapThemeColors';

// Everything is drawn from one countries file we host ourselves, so there's no tile server or
// API key.
export function getBaseMapStyle(
  colors: MapThemeColors,
  { showBorders, showAsGlobe }: { showBorders: boolean; showAsGlobe: boolean },
): StyleSpecification {
  return {
    version: 8,
    projection: { type: showAsGlobe ? 'globe' : 'mercator' },
    sources: {
      [COUNTRIES_SOURCE_ID]: {
        type: 'geojson',
        data: `${import.meta.env.BASE_URL}data/naturalearth/countries.geojson`,
        promoteId: 'iso',
      },
    },
    layers: [
      { id: 'ocean', type: 'background', paint: { 'background-color': colors.ocean } },
      {
        id: LAND_LAYER_ID,
        type: 'fill',
        source: COUNTRIES_SOURCE_ID,
        paint: { 'fill-color': colors.land },
      },
      {
        id: BORDERS_LAYER_ID,
        type: 'line',
        source: COUNTRIES_SOURCE_ID,
        layout: { visibility: showBorders ? 'visible' : 'none' },
        paint: { 'line-color': colors.border, 'line-width': 0.5 },
      },
      { id: OVERLAYS_START_LAYER_ID, type: 'background', layout: { visibility: 'none' } },
    ],
  };
}
