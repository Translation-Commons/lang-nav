import 'maplibre-gl/dist/maplibre-gl.css';
import React, { PropsWithChildren, useMemo } from 'react';
import MapLibreMap from 'react-map-gl/maplibre';

import '@features/map/maplibre/style/setUpMapLibre';
import { getBaseMapStyle } from '@features/map/maplibre/style/getBaseMapStyle';
import type { MapThemeColors } from '@features/map/maplibre/style/useMapThemeColors';

// Screen readers announce the canvas by this name.
const MAP_LABELS = { 'Map.Title': 'World map' };

type Props = PropsWithChildren<{ colors: MapThemeColors }>;

const MapCanvas: React.FC<Props> = ({ colors, children }) => {
  // A new style object makes react-map-gl diff and restyle the map, so only build one when the
  // theme changes.
  const mapStyle = useMemo(() => getBaseMapStyle(colors), [colors]);

  return (
    <MapLibreMap
      mapStyle={mapStyle}
      locale={MAP_LABELS}
      dragRotate={false}
      pitchWithRotate={false}
      touchPitch={false}
      attributionControl={false}
    >
      {children}
    </MapLibreMap>
  );
};

export default MapCanvas;
