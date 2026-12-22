import type {
  Map as MapLibreMap,
  MapLayerMouseEvent,
  MapMouseEvent,
  StyleSpecification,
} from 'maplibre-gl';
import React from 'react';

import { BORDERS_LAYER_ID } from '@features/map/maplibre/mapLayerIds';

type LayerStubProps = {
  id: string;
  type?: string;
  source?: string;
  beforeId?: string;
  paint?: object;
  layout?: object;
  filter?: unknown;
};

export type MapStubProps = React.PropsWithChildren<{
  mapStyle: object;
  initialViewState: object;
  interactiveLayerIds: string[];
  onLoad: (event: { target: MapLibreMap }) => void;
  onError: (event: { target: MapLibreMap | null; error: Error; sourceId?: string }) => void;
  onMouseMove: (event: MapLayerMouseEvent) => void;
  onMouseOut: (event: MapMouseEvent) => void;
  onClick: (event: MapMouseEvent) => void;
}>;

// What the stand-ins last rendered with, so tests can fire the map's events and read the data
// handed to each source.
export const renderedMap: { props?: MapStubProps } = {};
export const renderedSources: Record<string, unknown> = {};
// How many times each source was handed new data, which is when react-map-gl calls setData.
export const sourceDataChanges: Record<string, number> = {};

// Stand-ins for react-map-gl's Map, Source and Layer, which need WebGL that jsdom doesn't have.
// Each layer renders as a div carrying its id, paint and layout, so tests can check what would
// be drawn.
export const mapLayerStubs = {
  default: (props: MapStubProps) => {
    renderedMap.props = props;
    return <div data-testid="map">{props.children}</div>;
  },
  Source: ({ id, data, children }: React.PropsWithChildren<{ id: string; data?: unknown }>) => {
    if (renderedSources[id] !== data) sourceDataChanges[id] = (sourceDataChanges[id] ?? 0) + 1;
    renderedSources[id] = data;
    // Like the real Source, hands its id only to its direct children.
    const layers = React.Children.map(children, (child) =>
      React.isValidElement(child) ? React.cloneElement(child, { source: id } as object) : child,
    );
    return <div data-source-id={id}>{layers}</div>;
  },
  Layer: ({ id, type, source, beforeId, paint, layout, filter }: LayerStubProps) => (
    <div
      data-layer-id={id}
      data-type={JSON.stringify(type)}
      data-source={JSON.stringify(source)}
      data-before-id={JSON.stringify(beforeId)}
      data-paint={JSON.stringify(paint)}
      data-layout={JSON.stringify(layout)}
      data-filter={JSON.stringify(filter)}
    />
  ),
};

// The paint, filter or other JSON a layer stand-in was rendered with, or null if there is none.
export function getLayerAttribute(container: HTMLElement, layerId: string, attribute: string) {
  return JSON.parse(
    container.querySelector(`[data-layer-id="${layerId}"]`)?.getAttribute(attribute) ?? 'null',
  );
}

export function getRenderedLayerIds(container: HTMLElement): string[] {
  return [...container.querySelectorAll('[data-layer-id]')].map(
    (layer) => layer.getAttribute('data-layer-id') ?? '',
  );
}

// The base style's borders layer, as the stubbed map was last given it.
export function getRenderedBordersLayer() {
  const style = renderedMap.props?.mapStyle as StyleSpecification | undefined;
  return style?.layers.find(({ id }) => id === BORDERS_LAYER_ID);
}
