import type { FeatureCollection, Point } from 'geojson';
import type { ExpressionSpecification } from 'maplibre-gl';
import React from 'react';
import { Layer, Source } from 'react-map-gl/maplibre';

import type { DotProperties } from '@features/map/maplibre/dots/buildDotFeatures';
import {
  DOT_LABELS_LAYER_ID,
  DOTS_LAYER_ID,
  DOTS_SOURCE_ID,
} from '@features/map/maplibre/mapLayerIds';
import type { MapThemeColors } from '@features/map/maplibre/style/useMapThemeColors';

// The page's own font stack, drawn by the browser so every script renders.
const LABEL_FONTS = ['Avenir', 'Helvetica', 'Arial', 'sans-serif'];

const HOVER_SCALE = 1.5;

const isHovered: ExpressionSpecification = ['boolean', ['feature-state', 'hover'], false];

type Props = {
  dots: FeatureCollection<Point, DotProperties>;
  mapUnitPx: number;
  pinnedIds: string[];
  colors: MapThemeColors;
  // Changing the label filter makes MapLibre reprocess every dot, so skip the layer when unused.
  showLabels: boolean;
};

const MapDotLayers: React.FC<Props> = ({ dots, mapUnitPx, pinnedIds, colors, showLabels }) => {
  const isPinned: ExpressionSpecification = ['in', ['get', 'id'], ['literal', pinnedIds]];

  return (
    <Source id={DOTS_SOURCE_ID} type="geojson" data={dots} promoteId="id">
      <Layer
        id={DOTS_LAYER_ID}
        type="circle"
        filter={['get', 'hasDot']}
        layout={{ 'circle-sort-key': ['get', 'order'] }}
        paint={{
          'circle-radius': [
            '*',
            ['get', 'radius'],
            ['case', isHovered, HOVER_SCALE * mapUnitPx, mapUnitPx],
          ],
          'circle-stroke-width': ['*', ['get', 'strokeWidth'], mapUnitPx],
          'circle-color': ['get', 'fillColor'],
          'circle-stroke-color': [
            'case',
            ['any', isHovered, isPinned],
            colors.primary,
            ['get', 'strokeColor'],
          ],
        }}
      />
      {showLabels && <MapDotLabelLayer colors={colors} mapUnitPx={mapUnitPx} />}
    </Source>
  );
};

type LabelProps = { colors: MapThemeColors; mapUnitPx: number };

const MapDotLabelLayer: React.FC<LabelProps> = ({ colors, mapUnitPx }) => (
  <Layer
    id={DOT_LABELS_LAYER_ID}
    // Source only hands its id to its direct children, and this layer sits inside a component.
    source={DOTS_SOURCE_ID}
    type="symbol"
    filter={['!=', ['get', 'label'], '']}
    layout={{
      'text-field': ['get', 'label'],
      'text-font': LABEL_FONTS,
      'text-size': ['*', ['get', 'labelSize'], mapUnitPx],
      'text-anchor': ['case', ['get', 'hasDot'], 'top', 'center'],
      'text-offset': ['array', 'number', 2, ['get', 'labelOffset']],
      // Most important first, so when labels collide the bigger ones stay.
      'symbol-sort-key': ['-', ['get', 'order']],
    }}
    paint={{
      'text-color': colors.text,
      'text-halo-color': colors.ocean,
      'text-halo-width': 1,
    }}
  />
);

export default MapDotLayers;
