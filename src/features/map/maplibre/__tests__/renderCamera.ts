import { act, renderHook } from '@testing-library/react';

import type { GeoBounds } from '@features/map/maplibre/view/geoBounds';
import useMapCamera from '@features/map/maplibre/view/useMapCamera';
import type { MapProjection } from '@features/params/useStoredMapSettings';

import type { createFakeMap } from './fakeMap';

export function renderCamera(
  fake: ReturnType<typeof createFakeMap>,
  bounds?: GeoBounds,
  projection: MapProjection = 'flat',
) {
  let props = { entityBounds: bounds, projection };
  const hook = renderHook((current) => useMapCamera(current.entityBounds, current.projection), {
    initialProps: props,
  });
  act(() => hook.result.current.onLoad(fake.map));
  const update = (changes: Partial<typeof props>) => {
    props = { ...props, ...changes };
    hook.rerender(props);
  };
  return { ...hook, update };
}
