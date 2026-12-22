import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const registerRobinsonProjection = vi.fn<(centralLongitude: number) => Promise<boolean>>();
vi.mock('@features/map/maplibre/projection/registerRobinsonProjection', () => ({
  registerRobinsonProjection,
}));

// The registration is remembered for the visit, so each test starts from a fresh module.
async function importLoader() {
  vi.resetModules();
  return (await import('@features/map/maplibre/projection/loadRobinsonProjection'))
    .loadRobinsonProjection;
}

describe('loadRobinsonProjection', () => {
  beforeEach(() => {
    registerRobinsonProjection.mockReset();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it('registers Robinson centred on 11°E, like the old map', async () => {
    registerRobinsonProjection.mockResolvedValue(true);
    const loadRobinsonProjection = await importLoader();

    await expect(loadRobinsonProjection()).resolves.toBe(true);
    expect(registerRobinsonProjection).toHaveBeenCalledWith(11);
  });

  it('registers once however many maps ask', async () => {
    registerRobinsonProjection.mockResolvedValue(true);
    const loadRobinsonProjection = await importLoader();

    await Promise.all([loadRobinsonProjection(), loadRobinsonProjection()]);
    await loadRobinsonProjection();
    expect(registerRobinsonProjection).toHaveBeenCalledTimes(1);
  });

  // A failure can be passing (say, offline), so choosing Robinson again tries again.
  it('tries again after a failed registration', async () => {
    registerRobinsonProjection.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    const loadRobinsonProjection = await importLoader();

    await expect(loadRobinsonProjection()).resolves.toBe(false);
    await expect(loadRobinsonProjection()).resolves.toBe(true);
    expect(registerRobinsonProjection).toHaveBeenCalledTimes(2);
  });

  it('reports false with a [map] warning when its code fails to load', async () => {
    const error = new Error('Failed to fetch dynamically imported module');
    registerRobinsonProjection.mockRejectedValue(error);
    const loadRobinsonProjection = await importLoader();

    await expect(loadRobinsonProjection()).resolves.toBe(false);
    expect(console.warn).toHaveBeenCalledWith(
      '[map]',
      'Robinson projection could not load, maps draw flat instead',
      error,
    );
  });
});
