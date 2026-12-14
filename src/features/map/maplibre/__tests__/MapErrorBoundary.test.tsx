import { render, screen } from '@testing-library/react';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import MapErrorBoundary from '@features/map/maplibre/MapErrorBoundary';

const WEBGL_MESSAGE =
  "This map needs WebGL, which isn't working in this browser right now. Try reloading the page or turning on hardware acceleration.";

function Throws({ error }: { error: Error }): React.ReactNode {
  throw error;
}

describe('MapErrorBoundary', () => {
  // React logs every error a boundary catches; that noise isn't what these tests check.
  beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}));
  afterEach(() => vi.restoreAllMocks());

  it('shows the map when nothing goes wrong', () => {
    render(
      <MapErrorBoundary>
        <span>map</span>
      </MapErrorBoundary>,
    );
    expect(screen.getByText('map')).toBeInTheDocument();
  });

  it("explains that WebGL isn't working instead of showing a blank box", () => {
    render(
      <MapErrorBoundary>
        <Throws error={new Error('Failed to initialize WebGL')} />
      </MapErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(WEBGL_MESSAGE);
  });

  // The error MapLibre 6 itself throws when the browser can't create a WebGL2 context.
  it("recognises MapLibre's own GPU error", () => {
    const error = new Error('WebGL2 is required to display this map.');
    error.name = 'GPUInitializationError';
    render(
      <MapErrorBoundary>
        <Throws error={error} />
      </MapErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(WEBGL_MESSAGE);
  });

  it('gives a general message for other failures, such as a chunk that did not load', () => {
    render(
      <MapErrorBoundary>
        <Throws error={new Error('Failed to fetch dynamically imported module')} />
      </MapErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent("The map couldn't load.");
  });
});
