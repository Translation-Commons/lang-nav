import type { CRS } from 'maplibre-gl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  getRobinsonDefinition,
  ROBINSON_PROJECTION_NAME,
} from '@features/map/maplibre/projection/robinsonDefinition';

// Behaves like MapLibre's registry: a name can't be added twice until it's removed.
const maplibre = vi.hoisted(() => {
  const registered = new Set<string>();
  return {
    registered,
    addProjection: vi.fn(({ name }: CRS) => {
      if (registered.has(name)) throw new Error(`A projection called "${name}" already exists.`);
      registered.add(name);
    }),
    removeProjection: vi.fn((name: string) => registered.delete(name)),
    importScriptInWorkers: vi.fn(async (url: string) => void url),
    setWorkerUrl: vi.fn(),
  };
});
vi.mock('maplibre-gl', () => maplibre);

// A fresh module each time, as on a page load.
async function loadRegister() {
  vi.resetModules();
  return import('@features/map/maplibre/projection/registerRobinsonProjection');
}

describe('registerRobinsonProjection', () => {
  let warn: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    maplibre.registered.clear();
    vi.clearAllMocks();
    warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });
  afterEach(() => warn.mockRestore());

  // Registration can run before any map exists, and the handler's import starts MapLibre's
  // workers. Without the bundled worker's URL they load from where MapLibre's file used to be.
  it('points MapLibre at its bundled worker before starting the workers', async () => {
    const { registerRobinsonProjection } = await loadRegister();
    await registerRobinsonProjection(11);
    expect(maplibre.setWorkerUrl).toHaveBeenCalledTimes(1);
    expect(maplibre.setWorkerUrl.mock.invocationCallOrder[0]).toBeLessThan(
      maplibre.importScriptInWorkers.mock.invocationCallOrder[0],
    );
  });

  it('loads the worker handler, then registers the CRS and reports success', async () => {
    const { registerRobinsonProjection } = await loadRegister();
    await expect(registerRobinsonProjection(11)).resolves.toBe(true);

    expect(maplibre.importScriptInWorkers).toHaveBeenCalledTimes(1);
    // Imported as a module by URL: run from a blob, Vite's dev imports can't resolve.
    expect(maplibre.importScriptInWorkers.mock.calls[0][0]).toMatch(/#handler\.mjs$/);
    expect(maplibre.addProjection).toHaveBeenCalledWith(
      expect.objectContaining({
        name: ROBINSON_PROJECTION_NAME,
        definition: getRobinsonDefinition(11),
        tileMatrixSet: expect.objectContaining({ extentAtZoom0: expect.any(Number) }),
      }),
    );
    expect(maplibre.importScriptInWorkers.mock.invocationCallOrder[0]).toBeLessThan(
      maplibre.addProjection.mock.invocationCallOrder[0],
    );
    expect(warn).not.toHaveBeenCalled();
  });

  it('registers a CRS whose projection follows the centre it was given', async () => {
    const { registerRobinsonProjection } = await loadRegister();
    await registerRobinsonProjection(11);
    const { projection } = maplibre.addProjection.mock.calls[0][0];
    expect(projection.forward([11, 0])).toEqual([0, 0]);
  });

  it('reports failure with one [map] warning when MapLibre refuses the CRS', async () => {
    maplibre.addProjection.mockImplementationOnce(() => {
      throw new Error('API changed');
    });
    const { registerRobinsonProjection } = await loadRegister();
    await expect(registerRobinsonProjection(11)).resolves.toBe(false);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      '[map]',
      expect.stringMatching(/Robinson.*maps draw flat/),
      expect.any(Error),
    );
  });

  it('reports failure, and registers nothing, when the workers cannot load the handler', async () => {
    maplibre.importScriptInWorkers.mockRejectedValueOnce(new Error('404'));
    const { registerRobinsonProjection } = await loadRegister();
    await expect(registerRobinsonProjection(11)).resolves.toBe(false);
    expect(maplibre.addProjection).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      '[map]',
      expect.stringMatching(/Robinson.*maps draw flat/),
      expect.any(Error),
    );
  });

  it('tries the handler again on the next call after the workers failed to load it', async () => {
    maplibre.importScriptInWorkers.mockRejectedValueOnce(new Error('offline'));
    const { registerRobinsonProjection } = await loadRegister();
    await expect(registerRobinsonProjection(11)).resolves.toBe(false);
    await expect(registerRobinsonProjection(11)).resolves.toBe(true);
    expect(maplibre.importScriptInWorkers).toHaveBeenCalledTimes(2);
  });

  it('can be called twice, one after the other or at once, without a warning', async () => {
    const { registerRobinsonProjection } = await loadRegister();
    await expect(registerRobinsonProjection(11)).resolves.toBe(true);
    await expect(
      Promise.all([registerRobinsonProjection(11), registerRobinsonProjection(11)]),
    ).resolves.toEqual([true, true]);
    expect(maplibre.importScriptInWorkers).toHaveBeenCalledTimes(1);
    expect(warn).not.toHaveBeenCalled();
  });

  it('survives a hot reload, which runs the module again with the CRS still registered', async () => {
    await (await loadRegister()).registerRobinsonProjection(11);
    const reloaded = await loadRegister();
    await expect(reloaded.registerRobinsonProjection(11)).resolves.toBe(true);
    expect(warn).not.toHaveBeenCalled();
  });

  it('replaces the CRS when called again with another centre', async () => {
    const { registerRobinsonProjection } = await loadRegister();
    await registerRobinsonProjection(11);
    await expect(registerRobinsonProjection(0)).resolves.toBe(true);
    expect(maplibre.addProjection).toHaveBeenLastCalledWith(
      expect.objectContaining({ definition: getRobinsonDefinition(0) }),
    );
  });
});
