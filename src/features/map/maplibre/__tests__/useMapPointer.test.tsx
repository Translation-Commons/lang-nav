import { act, render, renderHook, screen } from '@testing-library/react';
import type { MapGeoJSONFeature, MapLayerMouseEvent, MapMouseEvent } from 'maplibre-gl';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import HoverCardContext from '@features/layers/hovercard/HoverCardContext';
import DrawableData from '@features/map/DrawableData';
import { COUNTRIES_SOURCE_ID, DOTS_SOURCE_ID } from '@features/map/maplibre/mapLayerIds';
import useMapPointer from '@features/map/maplibre/view/useMapPointer';

import { createFakeMap } from './fakeMap';
import { makeLanguage, makeTerritory } from './mapTestEntities';

// The hover card's own fields need page params and data; what it was asked to show is enough.
vi.mock('@features/map/MapHoverCard', () => ({
  default: ({ ent, showData, allowSidebar }: Record<string, unknown> & { ent: DrawableData }) => (
    <span>
      {ent.nameDisplay} data:{String(showData)} sidebar:{String(allowSidebar)}
    </span>
  ),
}));

const french = makeLanguage('fra');
const german = makeLanguage('deu');
const siachen = makeTerritory('');
const entitiesById: Record<string, DrawableData> = { fra: french, deu: german, '': siachen };

const hoverCard = {
  showHoverCard: vi.fn(),
  hideHoverCard: vi.fn(),
  onMouseLeaveTriggeringElement: vi.fn(),
};
const onClick = vi.fn();

function feature(id: string, source = DOTS_SOURCE_ID) {
  return { id, source } as unknown as MapGeoJSONFeature;
}

function renderPointer({ showData = true, allowSidebar = false } = {}) {
  const fake = createFakeMap();
  const wrapper = ({ children }: React.PropsWithChildren) => (
    <HoverCardContext.Provider value={hoverCard}>{children}</HoverCardContext.Provider>
  );
  let renderCount = 0;
  const hook = renderHook(
    () => {
      renderCount += 1;
      return useMapPointer({
        getFeatureEntity: (hovered) => {
          const ent = entitiesById[String(hovered.id)];
          return ent && { ent, showData };
        },
        interactiveLayerIds: ['dots'],
        onClick,
        allowSidebar,
      });
    },
    { wrapper },
  );
  const moveOver = (features: MapGeoJSONFeature[]) =>
    act(() =>
      hook.result.current.onMouseMove({
        target: fake.map,
        features,
        originalEvent: { clientX: 10, clientY: 20 },
      } as unknown as MapLayerMouseEvent),
    );
  const leave = () =>
    act(() => hook.result.current.onMouseOut({ target: fake.map } as unknown as MapMouseEvent));
  const click = () =>
    hook.result.current.onClick({ target: fake.map, point: { x: 1, y: 2 } } as MapMouseEvent);
  return { fake, hook, moveOver, leave, click, getRenderCount: () => renderCount };
}

describe('useMapPointer hover', () => {
  beforeEach(() => vi.clearAllMocks());

  it('highlights the hovered feature and shows its card at the pointer', () => {
    const { fake, moveOver } = renderPointer();
    moveOver([feature('fra')]);
    expect(fake.mocks.setFeatureState).toHaveBeenCalledWith(
      { source: DOTS_SOURCE_ID, id: 'fra' },
      { hover: true },
    );
    expect(fake.canvas.style.cursor).toBe('pointer');
    const [card, x, y] = hoverCard.showHoverCard.mock.calls[0];
    expect([x, y]).toEqual([10, 20]);
    render(card);
    expect(screen.getByText('fra data:true sidebar:false')).toBeInTheDocument();
  });

  // In the locale view a country without a matching locale has no data of its own.
  it('tells the card whether there is data to show and whether clicks pin', () => {
    const { moveOver } = renderPointer({ showData: false, allowSidebar: true });
    moveOver([feature('fra')]);
    render(hoverCard.showHoverCard.mock.calls[0][0]);
    expect(screen.getByText('fra data:false sidebar:true')).toBeInTheDocument();
  });

  it('clears the previous feature when moving to another', () => {
    const { fake, moveOver } = renderPointer();
    moveOver([feature('fra')]);
    moveOver([feature('deu')]);
    expect(fake.mocks.setFeatureState).toHaveBeenCalledWith(
      { source: DOTS_SOURCE_ID, id: 'fra' },
      { hover: false },
    );
    expect(fake.mocks.setFeatureState).toHaveBeenLastCalledWith(
      { source: DOTS_SOURCE_ID, id: 'deu' },
      { hover: true },
    );
  });

  it('does nothing more while the pointer stays on the same feature', () => {
    const { fake, moveOver } = renderPointer();
    moveOver([feature('fra')]);
    moveOver([feature('fra')]);
    expect(fake.mocks.setFeatureState).toHaveBeenCalledTimes(1);
    expect(hoverCard.showHoverCard).toHaveBeenCalledTimes(1);
  });

  it('clears the hover and the card when the pointer leaves the map', () => {
    const { fake, moveOver, leave } = renderPointer();
    moveOver([feature('fra')]);
    leave();
    expect(fake.mocks.setFeatureState).toHaveBeenLastCalledWith(
      { source: DOTS_SOURCE_ID, id: 'fra' },
      { hover: false },
    );
    expect(hoverCard.onMouseLeaveTriggeringElement).toHaveBeenCalledTimes(1);
    expect(fake.canvas.style.cursor).toBe('');
  });

  // Hovering is the most frequent thing on the map, and a re-render here re-renders every layer.
  it('hovers from dot to dot without re-rendering', () => {
    const { moveOver, leave, getRenderCount } = renderPointer();
    const rendersBefore = getRenderCount();
    moveOver([feature('fra')]);
    moveOver([feature('deu')]);
    leave();
    expect(getRenderCount()).toBe(rendersBefore);
  });

  it('clears the hover when moving onto empty map', () => {
    const { fake, moveOver } = renderPointer();
    moveOver([feature('fra')]);
    moveOver([]);
    expect(fake.mocks.setFeatureState).toHaveBeenLastCalledWith(
      { source: DOTS_SOURCE_ID, id: 'fra' },
      { hover: false },
    );
  });

  it('leaves the card alone when leaving with nothing hovered', () => {
    const { leave } = renderPointer();
    leave();
    expect(hoverCard.onMouseLeaveTriggeringElement).not.toHaveBeenCalled();
  });

  // The Siachen Glacier shape's iso is '', which can't hold feature state.
  it('skips a country shape with an empty iso', () => {
    const { fake, moveOver } = renderPointer();
    moveOver([feature('', COUNTRIES_SOURCE_ID)]);
    expect(fake.mocks.setFeatureState).not.toHaveBeenCalled();
    expect(hoverCard.showHoverCard).not.toHaveBeenCalled();
    expect(fake.canvas.style.cursor).toBe('');
  });
});

describe('useMapPointer click', () => {
  beforeEach(() => vi.clearAllMocks());

  it('opens the entity under the click', () => {
    const { fake, click } = renderPointer();
    fake.mocks.queryRenderedFeatures.mockReturnValue([feature('deu')]);
    click();
    expect(fake.mocks.queryRenderedFeatures).toHaveBeenCalledWith(
      { x: 1, y: 2 },
      { layers: ['dots'] },
    );
    expect(onClick).toHaveBeenCalledWith(german);
  });

  it('does nothing when clicking empty map', () => {
    const { click } = renderPointer();
    click();
    expect(onClick).not.toHaveBeenCalled();
  });

  // Querying a layer the style hasn't added yet makes MapLibre log an error.
  it('only looks in layers the map has drawn', () => {
    const { fake, click } = renderPointer();
    fake.mocks.getLayer.mockReturnValue(undefined as never);
    click();
    expect(fake.mocks.queryRenderedFeatures).toHaveBeenCalledWith({ x: 1, y: 2 }, { layers: [] });
  });
});
