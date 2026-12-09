import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import buildDotFeatures from '@features/map/maplibre/dots/buildDotFeatures';
import { DOTS_LAYER_ID } from '@features/map/maplibre/mapLayerIds';
import useRevealInView from '@features/map/maplibre/view/useRevealInView';
import Field from '@features/transforms/fields/Field';

import { evaluateExpression } from './evaluateExpression';
import { createFakeMap } from './fakeMap';
import { makeLanguage } from './mapTestEntities';

vi.mock('@features/map/maplibre/style/resolveCssColor', () => ({
  resolveCssColor: (color: string) => color,
}));

const dotOptions = {
  sizeScalar: 1,
  getScale: () => 1,
  getColor: null,
  outlineColor: 'blue',
  labelField: Field.None,
};
// Most important first: Hausa in Nigeria, Hindi in India, Swahili in Kenya.
const dots = buildDotFeatures(
  [
    makeLanguage('hau', { latitude: 9, longitude: 8 }),
    makeLanguage('hin', { latitude: 22, longitude: 79 }),
    makeLanguage('swh', { latitude: 0.5, longitude: 38 }),
  ],
  dotOptions,
);
function getDot(id: string) {
  return dots.features.find((dot) => dot.properties.id === id)!.properties;
}
const [hausa, hindi, swahili] = ['hau', 'hin', 'swh'].map(getDot);
const africa = [
  [-20, -35],
  [55, 38],
];
const world = [
  [-180, -85],
  [180, 85],
];

// Animation frames run only when the test says so, like a browser between two paints.
let frames: Map<number, FrameRequestCallback>;
function runFrame() {
  const callbacks = [...frames.values()];
  frames.clear();
  act(() => callbacks.forEach((callback) => callback(0)));
}

function renderReveal(limit = 1, mapUnitPx = 1) {
  const fake = createFakeMap();
  let renderCount = 0;
  const hook = renderHook(
    (props) => {
      renderCount += 1;
      return useRevealInView(fake.map, props.dots, props.limit, props.mapUnitPx);
    },
    { initialProps: { limit, mapUnitPx, dots } },
  );
  return { fake, hook, getRenderCount: () => renderCount };
}

function paintedRadius(fake: ReturnType<typeof createFakeMap>, dot: Record<string, unknown>) {
  const radiusCalls = fake.mocks.setPaintProperty.mock.calls.filter(
    ([layerId, property]) => layerId === DOTS_LAYER_ID && property === 'circle-radius',
  );
  return evaluateExpression(radiusCalls[radiusCalls.length - 1]?.[2], { properties: dot });
}

describe('useRevealInView', () => {
  beforeEach(() => {
    frames = new Map();
    let nextFrame = 1;
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.set(nextFrame, callback);
      return nextFrame++;
    });
    vi.stubGlobal('cancelAnimationFrame', (frame: number) => frames.delete(frame));
  });

  afterEach(() => vi.unstubAllGlobals());

  it('starts with the cut-off for the dots in view', () => {
    const { hook } = renderReveal(1);
    expect(hook.result.current).toBe(hausa.order);
  });

  it('repaints the dots while the map moves, without re-rendering', () => {
    const { fake, getRenderCount } = renderReveal(2, 2);
    const rendersBefore = getRenderCount();
    fake.state.view = africa;

    fake.fire('move');
    runFrame();

    expect(paintedRadius(fake, swahili)).toBe(swahili.radius * 2);
    expect(paintedRadius(fake, hindi)).toBe(hindi.radius * 2);
    expect(getRenderCount()).toBe(rendersBefore);
  });

  it('repaints once per frame however many moves it sees', () => {
    const { fake } = renderReveal(2);
    fake.state.view = africa;
    fake.fire('move');
    fake.fire('move');
    fake.fire('move');
    runFrame();
    expect(fake.mocks.setPaintProperty).toHaveBeenCalledTimes(2);
  });

  it('keeps repainting through a long move', () => {
    const { fake } = renderReveal(2);
    fake.state.view = africa;
    fake.fire('move');
    runFrame();
    fake.state.view = world;
    fake.fire('move');
    runFrame();
    expect(paintedRadius(fake, hindi)).toBeGreaterThan(0);
    expect(paintedRadius(fake, swahili)).toBe(0);
  });

  it('repaints a new cut-off once, not again on later frames', () => {
    const { fake } = renderReveal(2);
    fake.state.view = africa;
    fake.fire('move');
    runFrame();
    fake.fire('move');
    runFrame();
    expect(fake.mocks.setPaintProperty).toHaveBeenCalledTimes(2);
  });

  it('shows every dot again when the limit is turned off', () => {
    const { hook } = renderReveal(1);
    expect(hook.result.current).not.toBe(0);
    hook.rerender({ limit: 0, mapUnitPx: 1, dots });
    expect(hook.result.current).toBe(0);
  });

  it('works out the cut-off from new dots, such as after a sort', () => {
    const { hook } = renderReveal(1);
    const swahiliFirst = buildDotFeatures(
      [
        makeLanguage('swh', { latitude: 0.5, longitude: 38 }),
        makeLanguage('hau', { latitude: 9, longitude: 8 }),
      ],
      dotOptions,
    );
    hook.rerender({ limit: 1, mapUnitPx: 1, dots: swahiliFirst });
    const newSwahili = swahiliFirst.features.find((dot) => dot.properties.id === 'swh');
    expect(hook.result.current).toBe(newSwahili?.properties.order);
  });

  it('skips the repaint while the cut-off stays the same', () => {
    const { fake } = renderReveal(2);
    fake.fire('move');
    runFrame();
    fake.fire('move');
    runFrame();
    expect(fake.mocks.setPaintProperty).not.toHaveBeenCalled();
  });

  it('tells React the new cut-off once the move ends', () => {
    const { fake, hook, getRenderCount } = renderReveal(2);
    const rendersBefore = getRenderCount();
    fake.state.view = africa;
    act(() => fake.fire('moveend'));
    expect(hook.result.current).toBe(swahili.order);
    expect(getRenderCount()).toBe(rendersBefore + 1);
  });

  it('paints at the current map size after a resize', () => {
    const { fake, hook } = renderReveal(2, 1);
    hook.rerender({ limit: 2, mapUnitPx: 3, dots });
    fake.state.view = africa;
    fake.fire('move');
    runFrame();
    expect(paintedRadius(fake, swahili)).toBe(swahili.radius * 3);
  });

  it('shows every dot, and stops listening, without a limit', () => {
    const { fake, hook } = renderReveal(0);
    expect(hook.result.current).toBe(0);
    expect(fake.listenerCount('move')).toBe(0);
  });

  it('waits for the dot layer before painting it', () => {
    const { fake } = renderReveal(2);
    fake.mocks.getLayer.mockReturnValue(undefined as never);
    fake.state.view = africa;
    fake.fire('move');
    runFrame();
    expect(fake.mocks.setPaintProperty).not.toHaveBeenCalled();
  });

  it('stops listening and drops a pending frame when unmounted', () => {
    const { fake, hook } = renderReveal(2);
    fake.fire('move');
    hook.unmount();
    expect(fake.listenerCount('move')).toBe(0);
    expect(fake.listenerCount('moveend')).toBe(0);
    expect(frames.size).toBe(0);
  });

  it('shows every dot before the map has loaded', () => {
    const hook = renderHook(() => useRevealInView(undefined, dots, 1, 1));
    expect(hook.result.current).toBe(0);
  });
});
