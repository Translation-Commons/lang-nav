import { render, screen } from '@testing-library/react';
import type { StyleSpecification } from 'maplibre-gl';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';

import MapCanvas from '@features/map/maplibre/MapCanvas';
import { getBaseMapStyle } from '@features/map/maplibre/style/getBaseMapStyle';

type MapStubProps = React.PropsWithChildren<{ mapStyle: StyleSpecification }>;

let receivedStyle: StyleSpecification | undefined;

// jsdom has no WebGL or workers, so stand in for the map and skip the worker setup.
vi.mock('@features/map/maplibre/style/setUpMapLibre', () => ({}));
vi.mock('react-map-gl/maplibre', () => ({
  default: ({ mapStyle, children }: MapStubProps) => {
    receivedStyle = mapStyle;
    return <div data-testid="map">{children}</div>;
  },
}));

const colors = { ocean: '#ffffff', land: '#bcbcbc', border: '#ffffff' };

describe('MapCanvas', () => {
  it('draws the base map style for the theme colours', () => {
    render(<MapCanvas colors={colors} />);
    expect(receivedStyle).toEqual(getBaseMapStyle(colors));
  });

  it('renders its children inside the map', () => {
    render(
      <MapCanvas colors={colors}>
        <span>overlay</span>
      </MapCanvas>,
    );
    expect(screen.getByTestId('map')).toContainElement(screen.getByText('overlay'));
  });
});
