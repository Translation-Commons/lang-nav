import React from 'react';

type LayerStubProps = { id: string; paint?: object; filter?: unknown };

// Stand-ins for react-map-gl's Source and Layer, which need a WebGL map that jsdom doesn't have.
// Each layer renders as a div carrying its id and paint, so tests can check what would be drawn.
export const mapLayerStubs = {
  Source: ({ id, children }: React.PropsWithChildren<{ id: string }>) => (
    <div data-source-id={id}>{children}</div>
  ),
  Layer: ({ id, paint, filter }: LayerStubProps) => (
    <div
      data-layer-id={id}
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
