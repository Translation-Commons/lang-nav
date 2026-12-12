import type {
  ExpressionSpecification,
  FilterSpecification,
  SymbolLayerSpecification,
} from 'maplibre-gl';
import React from 'react';
import { Layer, Source } from 'react-map-gl/maplibre';

import type { CountryNameFeatures } from '@features/map/maplibre/labels/getCountryNameFeatures';
import {
  COUNTRY_NAMES_LAYER_ID,
  COUNTRY_NAMES_SOURCE_ID,
  OVERLAYS_START_LAYER_ID,
} from '@features/map/maplibre/mapLayerIds';
import { LABEL_FONTS } from '@features/map/maplibre/style/labelFonts';
import type { MapThemeColors } from '@features/map/maplibre/style/useMapThemeColors';

const population: ExpressionSpecification = ['get', 'population'];

// Collisions alone would leave names on empty ocean, such as uninhabited islands, at world zoom,
// so each zoom level sets a smallest population to name. MapLibre reads this at whole zoom levels.
const NAMED_AT_ZOOM: FilterSpecification = [
  'step',
  ['zoom'],
  ['>=', population, 20_000_000],
  2,
  ['>=', population, 2_000_000],
  3,
  ['>=', population, 200_000],
  4,
  true,
];

const LAYOUT = {
  'text-field': ['get', 'name'],
  // With no glyph server MapLibre draws with the browser's fonts and reads the weight from the
  // first font's name. No font is called that, so the browser falls back to Avenir at that weight.
  'text-font': ['Avenir Semibold', ...LABEL_FONTS],
  'text-size': 11,
  // A name that collides with one already placed is hidden, so the most populous go first and
  // smaller countries appear as zooming in makes room.
  'symbol-sort-key': ['-', population],
} satisfies SymbolLayerSpecification['layout'];

type Props = { features: CountryNameFeatures; colors: MapThemeColors };

const MapCountryNameLayer: React.FC<Props> = ({ features, colors }) => (
  <Source id={COUNTRY_NAMES_SOURCE_ID} type="geojson" data={features}>
    <Layer
      id={COUNTRY_NAMES_LAYER_ID}
      type="symbol"
      // Under the dots, which are the data, and so lose any collision with the dots' labels.
      beforeId={OVERLAYS_START_LAYER_ID}
      filter={NAMED_AT_ZOOM}
      layout={LAYOUT}
      paint={{
        'text-color': colors.text,
        'text-halo-color': colors.card,
        'text-halo-width': 2,
      }}
    />
  </Source>
);

export default MapCountryNameLayer;
