import { beforeAll, describe, expect, it, vi } from 'vitest';

import {
  getRobinsonDefinition,
  parseRobinsonDefinition,
} from '@features/map/maplibre/projection/robinsonDefinition';
import { createRobinsonProjection } from '@features/map/maplibre/projection/robinsonProjection';

// MapLibre's workers give an imported script `self.setProjectionHandler`; the page doesn't.
const setProjectionHandler = vi.fn();

beforeAll(async () => {
  Object.assign(self, { setProjectionHandler });
  await import('@features/map/maplibre/projection/robinsonWorkerHandler');
});

describe('the Robinson definition string', () => {
  it.each([0, 11, -169.5])('carries the centre longitude %s there and back', (centre) => {
    expect(parseRobinsonDefinition(getRobinsonDefinition(centre))).toBe(centre);
  });

  it("isn't mistaken for another projection's definition", () => {
    expect(parseRobinsonDefinition('+proj=tmerc +lat_0=0 +lon_0=173')).toBeUndefined();
    expect(parseRobinsonDefinition('')).toBeUndefined();
  });
});

describe('the worker projection handler', () => {
  const getHandler = () => setProjectionHandler.mock.calls[0][0];

  it('is set once when MapLibre imports the script into a worker', () => {
    expect(setProjectionHandler).toHaveBeenCalledTimes(1);
  });

  it('builds the same projection in the workers as on the page, for the same centre', () => {
    const inWorker = getHandler()(getRobinsonDefinition(11));
    const onPage = createRobinsonProjection(11);
    for (const position of [
      [11, 0],
      [191, 60],
      [-169, -45],
      [100, 89],
    ]) {
      expect(inWorker.forward(position)).toEqual(onPage.forward(position));
    }
  });

  it("refuses a definition that isn't ours, so the tiles fail instead of drawing elsewhere", () => {
    expect(() => getHandler()('+proj=tmerc +lon_0=173')).toThrow(/Robinson/);
  });
});
