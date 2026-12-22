import 'maplibre-gl/dist/maplibre-gl.css';
import type { ErrorEvent, Map as MapLibreMapInstance } from 'maplibre-gl';
import React, { useMemo } from 'react';
import MapLibreMap from 'react-map-gl/maplibre';

import MapContentLayers from '@features/map/maplibre/MapContentLayers';
import '@features/map/maplibre/style/setUpMapLibre';
import { getBaseMapStyle } from '@features/map/maplibre/style/getBaseMapStyle';
import useMapErrors, { type MapName } from '@features/map/maplibre/useMapErrors';
import { toMapLibreBounds } from '@features/map/maplibre/view/geoBounds';
import markMapIdle from '@features/map/maplibre/view/markMapIdle';
import type { MapPointer } from '@features/map/maplibre/view/useMapPointer';
import { WORLD_BOUNDS } from '@features/map/maplibre/view/zoomLimits';
import type { MapProjection } from '@features/params/useStoredMapSettings';

// Screen readers announce the canvas by this name.
const MAP_LABELS = { 'Map.Title': 'World map' };
const INITIAL_VIEW = { bounds: toMapLibreBounds(WORLD_BOUNDS) };
const NO_TILT_OR_ATTRIBUTION = {
  dragRotate: false,
  pitchWithRotate: false,
  touchPitch: false,
  attributionControl: false,
} as const;

// A worker that can't build Robinson fails every tile, and MapLibre reports each one with the
// source it belongs to. The map would never finish loading, with the land misplaced and no dots.
function isFailedTile(event: Pick<ErrorEvent, 'target'>): boolean {
  return Boolean(event.target) && 'sourceId' in event;
}

type Props = {
  mapName: MapName;
  onLoad: (map: MapLibreMapInstance) => void;
  projection: MapProjection;
  onRobinsonFailed: (error: unknown) => void;
} & MapPointer &
  React.ComponentProps<typeof MapContentLayers>;

const MapCanvas: React.FC<Props> = ({
  mapName,
  onLoad,
  colors,
  content,
  minOrder,
  pinnedIds,
  pinnedTerritoryIds,
  showBorders,
  projection,
  onRobinsonFailed,
  countryNames,
  ...pointer
}) => {
  // A new style object makes react-map-gl diff and restyle the map, so only build one when the
  // theme, the borders or the projection change.
  const mapStyle = useMemo(
    () => getBaseMapStyle(colors, { showBorders, projection }),
    [colors, showBorders, projection],
  );
  const { onError, watchContext } = useMapErrors(mapName);

  return (
    <MapLibreMap
      initialViewState={INITIAL_VIEW}
      mapStyle={mapStyle}
      onLoad={(event) => {
        markMapIdle(event.target);
        watchContext(event.target);
        onLoad(event.target);
      }}
      onError={(event) => {
        if (projection === 'robinson' && isFailedTile(event)) return onRobinsonFailed(event.error);
        onError(event);
      }}
      locale={MAP_LABELS}
      interactiveLayerIds={content.interactiveLayerIds}
      {...pointer}
      {...NO_TILT_OR_ATTRIBUTION}
    >
      <MapContentLayers
        colors={colors}
        content={content}
        minOrder={minOrder}
        pinnedIds={pinnedIds}
        pinnedTerritoryIds={pinnedTerritoryIds}
        showBorders={showBorders}
        countryNames={countryNames}
      />
    </MapLibreMap>
  );
};

export default MapCanvas;
