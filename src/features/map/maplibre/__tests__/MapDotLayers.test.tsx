import { render } from '@testing-library/react';
import type { FeatureCollection, Point } from 'geojson';
import { describe, expect, it, vi } from 'vitest';

import type { DotProperties } from '@features/map/maplibre/dots/buildDotFeatures';
import MapDotLayers from '@features/map/maplibre/dots/MapDotLayers';
import {
  DOT_LABELS_LAYER_ID,
  DOTS_LAYER_ID,
  DOTS_SOURCE_ID,
} from '@features/map/maplibre/mapLayerIds';

import { getRenderedLayerIds } from './mapLayerStubs';
import { testThemeColors as colors } from './mapTestEntities';

vi.mock('react-map-gl/maplibre', async () => (await import('./mapLayerStubs')).mapLayerStubs);

const dots: FeatureCollection<Point, DotProperties> = { type: 'FeatureCollection', features: [] };

describe('MapDotLayers', () => {
  it('draws only the dots when no label field is chosen', () => {
    const { container } = render(
      <MapDotLayers dots={dots} pinnedIds={[]} colors={colors} showLabels={false} />,
    );
    expect(getRenderedLayerIds(container)).toEqual([DOTS_LAYER_ID]);
  });

  it('adds the label layer when a label field is chosen', () => {
    const { container } = render(
      <MapDotLayers dots={dots} pinnedIds={[]} colors={colors} showLabels />,
    );
    expect(getRenderedLayerIds(container)).toEqual([DOTS_LAYER_ID, DOT_LABELS_LAYER_ID]);
  });

  // MapLibre refuses a layer without a source, and Source only hands its id to direct children.
  it('draws the dots and their labels from the dots source', () => {
    const { container } = render(
      <MapDotLayers dots={dots} pinnedIds={[]} colors={colors} showLabels />,
    );
    const layers = [...container.querySelectorAll('[data-layer-id]')];
    expect(layers.map((layer) => layer.getAttribute('data-source'))).toEqual([
      DOTS_SOURCE_ID,
      DOTS_SOURCE_ID,
    ]);
  });

  it('outlines pinned dots in the primary colour', () => {
    const { container } = render(
      <MapDotLayers dots={dots} pinnedIds={['fra']} colors={colors} showLabels={false} />,
    );
    const paint = container
      .querySelector(`[data-layer-id="${DOTS_LAYER_ID}"]`)
      ?.getAttribute('data-paint');
    expect(paint).toContain('"fra"');
    expect(paint).toContain(colors.primary);
  });
});
