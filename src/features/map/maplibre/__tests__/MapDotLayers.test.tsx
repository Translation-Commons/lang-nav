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

import { evaluateExpression } from './evaluateExpression';
import { getLayerAttribute, getRenderedLayerIds } from './mapLayerStubs';
import { testThemeColors as colors } from './mapTestEntities';

vi.mock('react-map-gl/maplibre', async () => (await import('./mapLayerStubs')).mapLayerStubs);

const dots: FeatureCollection<Point, DotProperties> = { type: 'FeatureCollection', features: [] };

describe('MapDotLayers', () => {
  it('hides the dots and labels below the cut-off, and sizes the rest for the map', () => {
    const { container } = render(
      <MapDotLayers
        dots={dots}
        mapUnitPx={2}
        minOrder={3}
        pinnedIds={[]}
        colors={colors}
        showLabels
      />,
    );
    const radius = getLayerAttribute(container, DOTS_LAYER_ID, 'data-paint')['circle-radius'];
    const labelFilter = getLayerAttribute(container, DOT_LABELS_LAYER_ID, 'data-filter');
    const dot = (order: number) => ({ properties: { order, radius: 2, label: 'Hausa' } });

    expect(evaluateExpression(radius, dot(5))).toBe(4);
    expect(evaluateExpression(radius, dot(2))).toBe(0);
    expect(evaluateExpression(labelFilter, dot(5))).toBe(true);
    expect(evaluateExpression(labelFilter, dot(2))).toBe(false);
  });

  // A sort key gives every dot its own draw call; the data's order already puts the biggest on top.
  it('draws the dots without a sort key', () => {
    const { container } = render(
      <MapDotLayers
        dots={dots}
        mapUnitPx={1}
        minOrder={0}
        pinnedIds={[]}
        colors={colors}
        showLabels={false}
      />,
    );
    const layout = getLayerAttribute(container, DOTS_LAYER_ID, 'data-layout');
    expect(layout?.['circle-sort-key']).toBeUndefined();
  });

  it('sizes the labels for the map, like the dots', () => {
    const { container } = render(
      <MapDotLayers
        dots={dots}
        mapUnitPx={3}
        minOrder={0}
        pinnedIds={[]}
        colors={colors}
        showLabels
      />,
    );
    const layout = getLayerAttribute(container, DOT_LABELS_LAYER_ID, 'data-layout');
    expect(evaluateExpression(layout['text-size'], { properties: { labelSize: 4 } })).toBe(12);
  });

  it('draws only the dots when no label field is chosen', () => {
    const { container } = render(
      <MapDotLayers
        dots={dots}
        mapUnitPx={1}
        minOrder={0}
        pinnedIds={[]}
        colors={colors}
        showLabels={false}
      />,
    );
    expect(getRenderedLayerIds(container)).toEqual([DOTS_LAYER_ID]);
  });

  it('adds the label layer when a label field is chosen', () => {
    const { container } = render(
      <MapDotLayers
        dots={dots}
        mapUnitPx={1}
        minOrder={0}
        pinnedIds={[]}
        colors={colors}
        showLabels
      />,
    );
    expect(getRenderedLayerIds(container)).toEqual([DOTS_LAYER_ID, DOT_LABELS_LAYER_ID]);
  });

  // MapLibre refuses a layer without a source, and Source only hands its id to direct children.
  it('draws the dots and their labels from the dots source', () => {
    const { container } = render(
      <MapDotLayers
        dots={dots}
        mapUnitPx={1}
        minOrder={0}
        pinnedIds={[]}
        colors={colors}
        showLabels
      />,
    );
    const layers = [...container.querySelectorAll('[data-layer-id]')];
    expect(layers.map((layer) => JSON.parse(layer.getAttribute('data-source') ?? 'null'))).toEqual([
      DOTS_SOURCE_ID,
      DOTS_SOURCE_ID,
    ]);
  });

  it('outlines pinned dots in the primary colour', () => {
    const { container } = render(
      <MapDotLayers
        dots={dots}
        mapUnitPx={1}
        minOrder={0}
        pinnedIds={['fra']}
        colors={colors}
        showLabels={false}
      />,
    );
    const paint = container
      .querySelector(`[data-layer-id="${DOTS_LAYER_ID}"]`)
      ?.getAttribute('data-paint');
    expect(paint).toContain('"fra"');
    expect(paint).toContain(colors.primary);
  });
});
