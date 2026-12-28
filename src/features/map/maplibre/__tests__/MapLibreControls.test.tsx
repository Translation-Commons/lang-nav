import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Field from '@features/transforms/fields/Field';

import { EntityType } from '@entities/types/EntityTypes';

import { getButtonNames, renderControls } from './renderControls';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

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
      'Country names',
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
      'Country names',
    ]);
    expect(getButtonNames(screen.getByRole('group', { name: 'What the dots show' }))).toEqual([
      'Label entries by',
      'Color by',
    ]);
  });

  it.each([
    ['Label entries by', 'Label entries by: Name', 'Field Focus'],
    ['Color by', 'Color by: Population', 'Color By'],
  ])('"%s" is an icon with "%s" as its tooltip, opening over the map', (name, tooltip, option) => {
    renderControls({ params: { fieldFocus: Field.Name, colorBy: Field.Population } });
    const button = screen.getByRole('button', { name });
    expect(button).toHaveTextContent('');
    expect(button).toHaveAttribute('title', tooltip);
    fireEvent.click(button);
    expect(screen.getByText(option).closest('[data-side]')).toHaveAttribute('data-side', 'left');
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

  it.each([true, false])('"Country names" shown %s says so and flips it', (showMapCountryNames) => {
    const { setters } = renderControls({ params: { showMapCountryNames } });
    const button = screen.getByRole('button', { name: 'Country names' });
    expect(button).toHaveAttribute('aria-pressed', String(showMapCountryNames));
    expect(button).toHaveAttribute('title', 'Country names');
    fireEvent.click(button);
    expect(setters.setShowMapCountryNames).toHaveBeenCalledWith(!showMapCountryNames);
  });

  it.each([
    ['a map that does not allow them', false, {}],
    [
      'territories labelled by name',
      true,
      { entType: EntityType.Territory, fieldFocus: Field.Name },
    ],
  ])('leaves out "Country names" on %s', (_, allowCountryNames, params) => {
    renderControls({ allowCountryNames, params });
    expect(getButtonNames(screen.getByRole('group', { name: 'What the map shows' }))).toEqual([
      'Globe',
      'Country borders',
    ]);
  });
});
