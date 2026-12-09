import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, Mock, vi } from 'vitest';

import MapLibreControls from '@features/map/maplibre/MapLibreControls';
import { View } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

function renderControls({ isSmall = false } = {}) {
  (usePageParams as Mock).mockReturnValue(createMockUsePageParams({ view: View.Map }));
  const handlers = { zoomIn: vi.fn(), zoomOut: vi.fn(), resetView: vi.fn() };
  const { container } = render(<MapLibreControls {...handlers} isSmall={isSmall} />);
  return { handlers, column: container.firstElementChild as HTMLElement };
}

function getButtonNames(element: HTMLElement) {
  return [...element.querySelectorAll('button')].map((button) => button.getAttribute('aria-label'));
}

describe('MapLibreControls', () => {
  it.each([
    ['Zoom in', 'zoomIn'],
    ['Zoom out', 'zoomOut'],
    ['Reset view', 'resetView'],
  ] as const)('"%s" moves the map', (name, handler) => {
    const { handlers } = renderControls();
    fireEvent.click(screen.getByRole('button', { name }));
    expect(handlers[handler]).toHaveBeenCalledTimes(1);
    Object.entries(handlers)
      .filter(([key]) => key !== handler)
      .forEach(([, other]) => expect(other).not.toHaveBeenCalled());
  });

  it('lists the buttons top to bottom: moving the map, then what the dots show', () => {
    const { column } = renderControls();
    expect(getButtonNames(column)).toEqual([
      'Zoom in',
      'Zoom out',
      'Reset view',
      'Label locations by',
      'Color by',
    ]);
  });

  it('names each group, so screen readers announce them separately', () => {
    renderControls();
    expect(getButtonNames(screen.getByRole('group', { name: 'Move the map' }))).toEqual([
      'Zoom in',
      'Zoom out',
      'Reset view',
    ]);
    expect(getButtonNames(screen.getByRole('group', { name: 'What the dots show' }))).toEqual([
      'Label locations by',
      'Color by',
    ]);
  });

  it('spaces the groups further apart than the buttons inside them', () => {
    const { column } = renderControls();
    expect(column).toHaveClass('gap-3');
    screen.getAllByRole('group').forEach((group) => expect(group).toHaveClass('gap-1'));
  });

  // The button's own faint ring is the same blue as an active selector, so focus would vanish.
  it('rings the focused button with a gap, so focus shows on active buttons too', () => {
    const { column } = renderControls();
    expect(column).toHaveClass(
      '[&_button]:focus-visible:ring-ring',
      '[&_button]:focus-visible:ring-offset-2',
      '[&_button]:focus-visible:ring-offset-background',
    );
  });

  // A details-panel map is about 350px wide, so the column has to shrink to fit its height.
  it('uses smaller buttons and gaps on a small map', () => {
    const { column } = renderControls({ isSmall: true });
    expect(column).toHaveClass('gap-2', '[&_button]:size-6!', '[&_svg]:size-3.5!');
    expect(renderControls().column).not.toHaveClass('[&_button]:size-6!');
  });
});
