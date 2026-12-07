import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import MapLibreControls from '@features/map/maplibre/MapLibreControls';

function renderControls() {
  const handlers = { zoomIn: vi.fn(), zoomOut: vi.fn(), resetView: vi.fn() };
  render(<MapLibreControls {...handlers} />);
  return handlers;
}

describe('MapLibreControls', () => {
  it.each([
    ['Zoom in', 'zoomIn'],
    ['Zoom out', 'zoomOut'],
    ['Reset view', 'resetView'],
  ] as const)('"%s" moves the map', (name, handler) => {
    const handlers = renderControls();
    fireEvent.click(screen.getByRole('button', { name }));
    expect(handlers[handler]).toHaveBeenCalledTimes(1);
    Object.entries(handlers)
      .filter(([key]) => key !== handler)
      .forEach(([, other]) => expect(other).not.toHaveBeenCalled());
  });

  it('groups the buttons under one name, in order', () => {
    renderControls();
    const group = screen.getByRole('group', { name: 'Move the map' });
    const names = [...group.querySelectorAll('button')].map((button) =>
      button.getAttribute('aria-label'),
    );
    expect(names).toEqual(['Zoom in', 'Zoom out', 'Reset view']);
  });
});
