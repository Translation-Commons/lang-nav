import type { Map as MapLibreMap, MapLayerMouseEvent, MapMouseEvent } from 'maplibre-gl';
import React from 'react';

type LayerStubProps = { id: string; source?: string; paint?: object; filter?: unknown };

export type MapStubProps = React.PropsWithChildren<{
  mapStyle: object;
  initialViewState: object;
  cursor: string;
  interactiveLayerIds: string[];
  onLoad: (event: { target: MapLibreMap }) => void;
  onError: (event: { target: MapLibreMap | null; error: Error }) => void;
  onMouseMove: (event: MapLayerMouseEvent) => void;
  onMouseOut: (event: MapMouseEvent) => void;
  onClick: (event: MapMouseEvent) => void;
}>;

// What the stand-ins last rendered with, so tests can fire the map's events and read the data
// handed to each source.
export const renderedMap: { props?: MapStubProps } = {};
export const renderedSources: Record<string, unknown> = {};

// Stand-ins for react-map-gl's Map, Source and Layer, which need WebGL that jsdom doesn't have.
// Each layer renders as a div carrying its id and paint, so tests can check what would be drawn.
export const mapLayerStubs = {
  default: (props: MapStubProps) => {
    renderedMap.props = props;
    return <div data-testid="map">{props.children}</div>;
  },
  Source: ({ id, data, children }: React.PropsWithChildren<{ id: string; data?: unknown }>) => {
    renderedSources[id] = data;
    // Like the real Source, hands its id only to its direct children.
    const layers = React.Children.map(children, (child) =>
      React.isValidElement(child) ? React.cloneElement(child, { source: id } as object) : child,
    );
    return <div data-source-id={id}>{layers}</div>;
  },
  Layer: ({ id, source, paint, filter }: LayerStubProps) => (
    <div
      data-layer-id={id}
      data-source={source}
      data-paint={JSON.stringify(paint)}
      data-filter={JSON.stringify(filter)}
    />
  ),
};

export function getRenderedLayerIds(container: HTMLElement): string[] {
  return [...container.querySelectorAll('[data-layer-id]')].map(
    (layer) => layer.getAttribute('data-layer-id') ?? '',
  );
}
