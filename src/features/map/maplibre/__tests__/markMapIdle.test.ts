import { describe, expect, it } from 'vitest';

import markMapIdle from '@features/map/maplibre/view/markMapIdle';

import { createFakeMap } from './fakeMap';

describe('markMapIdle', () => {
  it('marks the map busy until it first goes idle', () => {
    const fake = createFakeMap();
    markMapIdle(fake.map);
    expect(fake.container.dataset.mapIdle).toBe('false');

    fake.fire('idle');
    expect(fake.container.dataset.mapIdle).toBe('true');
  });

  it.each(['movestart', 'dataloading'])('marks the map busy again on %s', (eventType) => {
    const fake = createFakeMap();
    markMapIdle(fake.map);
    fake.fire('idle');

    fake.fire(eventType);
    expect(fake.container.dataset.mapIdle).toBe('false');
  });
});
