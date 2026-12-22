import type { LayerSpecification, SourceSpecification, StyleSpecification } from 'maplibre-gl';

import {
  BORDERS_LAYER_ID,
  COUNTRIES_SOURCE_ID,
  LAND_LAYER_ID,
  OVERLAYS_START_LAYER_ID,
  WORLD_LAYER_ID,
  WORLD_SOURCE_ID,
} from '@features/map/maplibre/mapLayerIds';
import { getProjectionType } from '@features/map/maplibre/style/getProjectionType';
import { getWorldOutline } from '@features/map/maplibre/style/getWorldOutline';
import type { MapThemeColors } from '@features/map/maplibre/style/useMapThemeColors';
import type { MapProjection } from '@features/params/useStoredMapSettings';

type BaseMapOptions = { showBorders: boolean; projection: MapProjection };

// Robinson's edge cuts the US and Antarctica, so it draws a copy of the shapes cut there.
function getCountriesUrl(projection: MapProjection): string {
  const fileName = projection === 'robinson' ? 'countries-robinson' : 'countries';
  return `${import.meta.env.BASE_URL}data/naturalearth/${fileName}.geojson`;
}

function getSources(projection: MapProjection): Record<string, SourceSpecification> {
  const countries: SourceSpecification = {
    type: 'geojson',
    data: getCountriesUrl(projection),
    promoteId: 'iso',
  };
  if (projection !== 'robinson') return { [COUNTRIES_SOURCE_ID]: countries };
  return {
    [COUNTRIES_SOURCE_ID]: countries,
    [WORLD_SOURCE_ID]: { type: 'geojson', data: getWorldOutline() },
  };
}

// The sea is the page colour. Robinson shows only the world in it, so the page tint around the
// map shows the world's outline, as around the globe.
function getSeaLayers(colors: MapThemeColors, projection: MapProjection): LayerSpecification[] {
  const ocean: LayerSpecification = {
    id: 'ocean',
    type: 'background',
    paint: { 'background-color': colors.ocean },
  };
  if (projection !== 'robinson') return [ocean];
  return [
    { ...ocean, layout: { visibility: 'none' } },
    {
      id: WORLD_LAYER_ID,
      type: 'fill',
      source: WORLD_SOURCE_ID,
      paint: { 'fill-color': colors.ocean },
    },
  ];
}

// Everything is drawn from one countries file we host ourselves, so there's no tile server or
// API key.
export function getBaseMapStyle(
  colors: MapThemeColors,
  { showBorders, projection }: BaseMapOptions,
): StyleSpecification {
  return {
    version: 8,
    projection: { type: getProjectionType(projection) },
    sources: getSources(projection),
    layers: [
      ...getSeaLayers(colors, projection),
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
