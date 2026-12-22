import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import buildDotFeatures from '@features/map/maplibre/dots/buildDotFeatures';
import useRevealInView from '@features/map/maplibre/view/useRevealInView';
import Field from '@features/transforms/fields/Field';

import { createFakeMap } from './fakeMap';
import { makeLanguage } from './mapTestEntities';

vi.mock('@features/map/maplibre/style/resolveCssColor', () => ({
  resolveCssColor: (color: string) => color,
}));

// Most important first: Hausa in Nigeria, Hindi in India, Swahili in Kenya.
const dots = buildDotFeatures(
  [
    makeLanguage('hau', { latitude: 9, longitude: 8 }),
    makeLanguage('hin', { latitude: 22, longitude: 79 }),
    makeLanguage('swh', { latitude: 0.5, longitude: 38 }),
  ],
  {
    sizeScalar: 1,
    getScale: () => 1,
    getColor: null,
    outlineColor: 'blue',
    labelField: Field.None,
  },
);
const orderOf = (id: string) =>
  dots.features.find((dot) => dot.properties.id === id)!.properties.order;

// Robinson's lng/lat box is bigger than the screen: here it holds all three, but Hausa's
// projected point is off the canvas, past its left edge.
function renderOnRobinson() {
  const fake = createFakeMap({
    width: 1000,
    height: 500,
    projection: 'custom:robinson',
    project: ([longitude]) => ({ x: longitude === 8 ? -40 : 500, y: 250 }),
  });
  const hook = renderHook(() => useRevealInView(fake.map, dots, 2, 1));
  return { fake, hook };
}

describe('useRevealInView in Robinson', () => {
  it('counts only the dots whose projected point is on the canvas', () => {
    const { hook } = renderOnRobinson();
    expect(hook.result.current).toBe(orderOf('swh'));
  });

  it('keeps counting on the canvas when the map stops moving', () => {
    const { fake, hook } = renderOnRobinson();
    act(() => fake.fire('moveend'));
    expect(hook.result.current).toBe(orderOf('swh'));
  });

  // A flat map's box is the screen, so it needs no projected points.
  it('does not project dots on a flat map', () => {
    const fake = createFakeMap();
    const hook = renderHook(() => useRevealInView(fake.map, dots, 2, 1));
    expect(hook.result.current).toBe(orderOf('hin'));
    expect(fake.mocks.project).not.toHaveBeenCalled();
  });
});
