import { act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createFakeMap } from './fakeMap';
import { renderedMap } from './mapLayerStubs';
import { renderMapCanvas } from './renderMapCanvas';

vi.mock('@features/map/maplibre/style/setUpMapLibre', () => ({}));
vi.mock('react-map-gl/maplibre', async () => (await import('./mapLayerStubs')).mapLayerStubs);

// A worker that can't build the projection fails every tile of every source, and the map never
// finishes loading. MapLibre reports each failed tile with the source it belongs to.
function failTile(error: Error, sourceId = 'countries') {
  const fake = createFakeMap({ projection: 'custom:robinson' });
  act(() => renderedMap.props?.onError({ target: fake.map, error, sourceId }));
}

describe('MapCanvas in Robinson', () => {
  beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}));
  afterEach(() => vi.restoreAllMocks());

  it('hands a failed tile to the Robinson fallback instead of logging a map error', () => {
    const onRobinsonFailed = vi.fn();
    renderMapCanvas({ projection: 'robinson', onRobinsonFailed });
    const error = new Error('Not a Robinson definition');
    failTile(error);
    expect(onRobinsonFailed).toHaveBeenCalledWith(error);
    expect(console.error).not.toHaveBeenCalled();
  });

  it.each(['dots', 'world'])('treats a failed %s tile the same way', (sourceId) => {
    const onRobinsonFailed = vi.fn();
    renderMapCanvas({ projection: 'robinson', onRobinsonFailed });
    failTile(new Error('worker'), sourceId);
    expect(onRobinsonFailed).toHaveBeenCalledTimes(1);
  });

  it('logs other errors as before', () => {
    const onRobinsonFailed = vi.fn();
    renderMapCanvas({ projection: 'robinson', onRobinsonFailed });
    const error = new Error('Could not load glyphs');
    const fake = createFakeMap({ projection: 'custom:robinson' });
    act(() => renderedMap.props?.onError({ target: fake.map, error }));
    expect(onRobinsonFailed).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith('[map]', 'details', 'map error', error);
  });

  it('logs a failed tile on the flat map as before', () => {
    const onRobinsonFailed = vi.fn();
    renderMapCanvas({ projection: 'flat', onRobinsonFailed });
    const error = new Error('tile');
    failTile(error);
    expect(onRobinsonFailed).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith('[map]', 'details', 'map error', error);
  });
});
