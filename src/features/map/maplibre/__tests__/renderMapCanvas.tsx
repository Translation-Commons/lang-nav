import { render } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { vi } from 'vitest';

import MapCanvas from '@features/map/maplibre/MapCanvas';
import MapErrorBoundary from '@features/map/maplibre/MapErrorBoundary';
import { DOTS_LAYER_ID } from '@features/map/maplibre/mapLayerIds';

import { testThemeColors as colors } from './mapTestEntities';

// Test files that use this must mock react-map-gl/maplibre with mapLayerStubs and skip
// setUpMapLibre.
export type MapCanvasProps = ComponentProps<typeof MapCanvas>;

export const languageContent: MapCanvasProps['content'] = {
  dots: { type: 'FeatureCollection', features: [] },
  mapUnitPx: 1,
  showTerritories: false,
  interactiveLayerIds: [DOTS_LAYER_ID],
  showLabels: false,
  territoryIds: [],
  territoryFill: { color: colors.land, opacity: 0.8 },
  getFeatureEntity: () => undefined,
};

export function renderMapCanvas(overrides: Partial<MapCanvasProps> = {}) {
  const props: MapCanvasProps = {
    mapName: 'details',
    colors,
    content: languageContent,
    minOrder: 0,
    showBorders: false,
    projection: 'flat' as const,
    countryNames: null,
    pinnedIds: [],
    pinnedTerritoryIds: [],
    onLoad: vi.fn(),
    onRobinsonFailed: vi.fn(),
    onMouseMove: vi.fn(),
    onMouseOut: vi.fn(),
    onClick: vi.fn(),
    ...overrides,
  };
  const view = render(
    <MapErrorBoundary>
      <MapCanvas {...props} />
    </MapErrorBoundary>,
  );
  return { ...view, props };
}
