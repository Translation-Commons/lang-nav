import { act, renderHook } from '@testing-library/react';

import type { GeoBounds } from '@features/map/maplibre/view/geoBounds';
import useMapCamera from '@features/map/maplibre/view/useMapCamera';

import type { createFakeMap } from './fakeMap';

export function renderCamera(
  fake: ReturnType<typeof createFakeMap>,
  bounds?: GeoBounds,
  showAsGlobe = false,
) {
  let props = { entityBounds: bounds, showAsGlobe };
  const hook = renderHook((current) => useMapCamera(current.entityBounds, current.showAsGlobe), {
    initialProps: props,
  });
  act(() => hook.result.current.onLoad(fake.map));
  const update = (changes: Partial<typeof props>) => {
    props = { ...props, ...changes };
    hook.rerender(props);
  };
  return { ...hook, update };
}
