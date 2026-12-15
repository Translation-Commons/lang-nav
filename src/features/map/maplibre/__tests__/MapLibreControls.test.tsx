import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, Mock, vi } from 'vitest';

import MapLibreControls from '@features/map/maplibre/MapLibreControls';
import type { PageParamsContextState } from '@features/params/PageParamsContext';
import { View } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

function renderControls({
  isSmall = false,
  params = {},
}: { isSmall?: boolean; params?: Partial<PageParamsContextState> } = {}) {
  const setters = { setShowMapBorders: vi.fn(), setShowMapAsGlobe: vi.fn() };
  (usePageParams as Mock).mockReturnValue(
    createMockUsePageParams({ view: View.Map, ...setters, ...params }),
  );
  const handlers = { zoomIn: vi.fn(), zoomOut: vi.fn(), resetView: vi.fn() };
  const { container } = render(<MapLibreControls {...handlers} isSmall={isSmall} />);
  return { handlers, setters, column: container.firstElementChild as HTMLElement };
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
    const button = screen.getByRole('button', { name });
    expect(button).not.toHaveAttribute('aria-pressed');
    fireEvent.click(button);
    expect(handlers[handler]).toHaveBeenCalledTimes(1);
    Object.entries(handlers)
      .filter(([key]) => key !== handler)
      .forEach(([, other]) => expect(other).not.toHaveBeenCalled());
  });

  it('lists the buttons top to bottom: moving the map, what it shows, then what the dots show', () => {
    const { column } = renderControls();
    expect(getButtonNames(column)).toEqual([
      'Zoom in',
      'Zoom out',
      'Reset view',
      'Globe',
      'Country borders',
      'Label entries by',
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
    expect(getButtonNames(screen.getByRole('group', { name: 'What the map shows' }))).toEqual([
      'Globe',
      'Country borders',
    ]);
    expect(getButtonNames(screen.getByRole('group', { name: 'What the dots show' }))).toEqual([
      'Label entries by',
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

  // A details-panel map is about 176px tall: 4px inset + 6 buttons of 24px + 3 gaps of 4px + 2 of
  // 6px is 172px.
  it('fits the column inside a 176px-tall map on a small map', () => {
    const { column } = renderControls({ isSmall: true });
    expect(column).toHaveClass('top-1', 'right-1', 'gap-1.5', '[&_button]:size-6!');
    expect(column).toHaveClass('[&_svg]:size-3.5!');
    expect(renderControls().column).not.toHaveClass('[&_button]:size-6!');
  });
});

// A fixed name with aria-pressed, so a screen reader says "Globe, pressed", not a contradiction.
describe('MapLibreControls map toggles', () => {
  it.each([
    ['Country borders', { showMapBorders: false }, 'false', 'setShowMapBorders', true],
    ['Country borders', { showMapBorders: true }, 'true', 'setShowMapBorders', false],
    ['Globe', { showMapAsGlobe: false }, 'false', 'setShowMapAsGlobe', true],
    ['Globe', { showMapAsGlobe: true }, 'true', 'setShowMapAsGlobe', false],
  ] as const)('"%s" with %o shows its state and flips it', (name, params, pressed, setter, on) => {
    const { setters } = renderControls({ params });
    const button = screen.getByRole('button', { name });
    expect(button).toHaveAttribute('aria-pressed', pressed);
    expect(button).toHaveAttribute('title', name);
    fireEvent.click(button);
    expect(setters[setter]).toHaveBeenCalledWith(on);
  });
});

// The details-panel map is about 176px tall, too short for every button, so what the map shows
// folds into one button there.
describe('MapLibreControls map options on a small map', () => {
  it('keeps every toggle in the column on a full-size map', () => {
    renderControls();
    expect(screen.queryByRole('button', { name: 'Map options' })).not.toBeInTheDocument();
  });

  it('folds the toggles into a "Map options" button on a small map', () => {
    const { column } = renderControls({ isSmall: true });
    expect(getButtonNames(column)).toEqual([
      'Zoom in',
      'Zoom out',
      'Reset view',
      'Map options',
      'Label entries by',
      'Color by',
    ]);
    expect(screen.queryByRole('button', { name: 'Country borders' })).not.toBeInTheDocument();
  });

  it('opens the toggles with focus on the first one, and they still work', async () => {
    const user = userEvent.setup();
    const { setters } = renderControls({ isSmall: true });
    await user.click(screen.getByRole('button', { name: 'Map options' }));

    const globe = await screen.findByRole('button', { name: 'Globe' });
    await waitFor(() => expect(globe).toHaveFocus());
    expect(globe).toHaveAttribute('aria-pressed', 'false');
    await user.click(globe);
    expect(setters.setShowMapAsGlobe).toHaveBeenCalledWith(true);
    await user.click(screen.getByRole('button', { name: 'Country borders' }));
    expect(setters.setShowMapBorders).toHaveBeenCalledWith(true);
  });

  it('closes on Escape and puts focus back on the "Map options" button', async () => {
    const user = userEvent.setup();
    renderControls({ isSmall: true });
    const options = screen.getByRole('button', { name: 'Map options' });
    await user.click(options);
    await screen.findByRole('button', { name: 'Country borders' });

    await user.keyboard('{Escape}');
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Country borders' })).not.toBeInTheDocument(),
    );
    expect(options).toHaveFocus();
  });

  it('names the popup, so screen readers say what opened', async () => {
    const user = userEvent.setup();
    renderControls({ isSmall: true });
    await user.click(screen.getByRole('button', { name: 'Map options' }));
    expect(await screen.findByRole('dialog', { name: 'Map options' })).toBeInTheDocument();
  });

  // The popup sits outside the column, so it needs the column's ring: the button's own faint
  // ring is the same blue as a toggle that is on.
  it('rings a focused toggle with a gap, so focus shows on a toggle that is on', async () => {
    const user = userEvent.setup();
    renderControls({ isSmall: true, params: { showMapAsGlobe: true } });
    await user.click(screen.getByRole('button', { name: 'Map options' }));
    expect(await screen.findByRole('dialog', { name: 'Map options' })).toHaveClass(
      '[&_button]:focus-visible:ring-ring',
      '[&_button]:focus-visible:ring-offset-2',
      '[&_button]:focus-visible:ring-offset-background',
    );
  });

  // Folded away, the toggles would otherwise give no sign that one of them is on.
  it('turns the "Map options" button blue while a toggle in it is on', () => {
    renderControls({ isSmall: true, params: { showMapBorders: true } });
    expect(screen.getByRole('button', { name: 'Map options' })).toHaveClass('bg-primary');
  });

  it('keeps the "Map options" button grey while every toggle in it is off', () => {
    renderControls({ isSmall: true });
    expect(screen.getByRole('button', { name: 'Map options' })).toHaveClass('bg-secondary');
  });
});
