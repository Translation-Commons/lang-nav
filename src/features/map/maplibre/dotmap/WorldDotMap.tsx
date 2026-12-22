import 'maplibre-gl/dist/maplibre-gl.css';
import type {
  CircleLayerSpecification,
  Map as MapLibreMapInstance,
  MapLayerMouseEvent,
} from 'maplibre-gl';
import { useMemo, useState } from 'react';
import MapLibreMap from 'react-map-gl/maplibre';

import '@features/map/maplibre/style/setUpMapLibre';
import { getBaseMapStyle } from '@features/map/maplibre/style/getBaseMapStyle';
import useMapThemeColors from '@features/map/maplibre/style/useMapThemeColors';
import useMapErrors, { type MapName } from '@features/map/maplibre/useMapErrors';
import { toMapLibreBounds } from '@features/map/maplibre/view/geoBounds';
import markMapIdle from '@features/map/maplibre/view/markMapIdle';
import { WORLD_BOUNDS } from '@features/map/maplibre/view/zoomLimits';

import type { DotHover, DotPoint, DotUnderlay, PointProperties } from './dotMapTypes';
import { DOT_INDEX_PROPERTY } from './dotPaint';
import useDotFeatures from './useDotFeatures';
import useFitWorld from './useFitWorld';
import WorldDotLayers, { DOTS_LAYER_ID } from './WorldDotLayers';
import WorldDotMapZoomButtons from './WorldDotMapZoomButtons';

export type { DotHover, DotPoint, DotUnderlay } from './dotMapTypes';

type Props<P extends PointProperties> = {
  points: DotPoint<P>[];
  dotPaint: CircleLayerSpecification['paint'];
  dotLayout?: CircleLayerSpecification['layout'];
  underlays?: DotUnderlay[];
  /** A point to ring, such as one hovered in a list beside the map. */
  highlightIndex?: number;
  onHover?: (hover: DotHover | null) => void;
  onSelect?: (index: number) => void;
  /** What screen readers call the map. */
  label: string;
  mapName?: MapName;
};

/**
 * A world map of points with zoom buttons, sized by its parent. MapLibre is large, so load this
 * with React.lazy inside a Suspense and a MapErrorBoundary.
 */
// Flat map with country borders: the dots need a fixed world shape to sit in.
const BASE_MAP_OPTIONS = { showBorders: true, projection: 'flat' } as const;
const INITIAL_VIEW = { bounds: toMapLibreBounds(WORLD_BOUNDS) };

function WorldDotMap<P extends PointProperties>({
  points,
  dotPaint,
  dotLayout,
  underlays = [],
  highlightIndex,
  onHover,
  onSelect,
  label,
  mapName = 'dashboard',
}: Props<P>) {
  const themeColors = useMapThemeColors();
  const mapStyle = useMemo(() => getBaseMapStyle(themeColors, BASE_MAP_OPTIONS), [themeColors]);
  const locale = useMemo(() => ({ 'Map.Title': label }), [label]);
  const { onError, watchContext } = useMapErrors(mapName);
  const [map, setMap] = useState<MapLibreMapInstance>();
  useFitWorld(map);
  const dots = useDotFeatures(points);

  const indexOf = (event: MapLayerMouseEvent) =>
    event.features?.[0]?.properties?.[DOT_INDEX_PROPERTY] as number | undefined;

  return (
    <div className="relative size-full">
      <WorldDotMapZoomButtons map={map} />
      <MapLibreMap
        initialViewState={INITIAL_VIEW}
        mapStyle={mapStyle}
        onLoad={(event) => {
          markMapIdle(event.target);
          watchContext(event.target);
          setMap(event.target);
        }}
        onError={onError}
        locale={locale}
        interactiveLayerIds={[DOTS_LAYER_ID]}
        onMouseMove={(event) => {
          if (!onHover) return;
          const index = indexOf(event);
          const { clientX, clientY } = event.originalEvent;
          onHover(index == null ? null : { index, clientX, clientY });
        }}
        onMouseLeave={() => onHover?.(null)}
        onClick={(event) => {
          const index = indexOf(event);
          if (index != null) onSelect?.(index);
        }}
        cursor={onHover || onSelect ? 'crosshair' : undefined}
        // Dashboards scroll past the map, so a plain scroll shouldn't zoom it.
        cooperativeGestures
        dragRotate={false}
        pitchWithRotate={false}
        touchPitch={false}
        attributionControl={false}
      >
        <WorldDotLayers
          dots={dots}
          dotPaint={dotPaint}
          dotLayout={dotLayout}
          underlays={underlays}
          highlightIndex={highlightIndex}
          highlightColor={themeColors.text}
        />
      </MapLibreMap>
    </div>
  );
}

export default WorldDotMap;
