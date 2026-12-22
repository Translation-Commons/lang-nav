import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { getButtonNames, renderControls } from './renderControls';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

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

  it('opens with focus on the projection drawn, and the choices still work', async () => {
    const user = userEvent.setup();
    const { setMapSettings, chooseProjection } = renderControls({ isSmall: true });
    await user.click(screen.getByRole('button', { name: 'Map options' }));

    const flat = await screen.findByRole('radio', { name: 'Flat' });
    await waitFor(() => expect(flat).toHaveFocus());
    expect(flat).toHaveAttribute('aria-checked', 'true');
    await user.click(screen.getByRole('radio', { name: 'Globe' }));
    expect(chooseProjection).toHaveBeenCalledWith('globe');
    await user.click(screen.getByRole('button', { name: 'Country borders' }));
    expect(setMapSettings).toHaveBeenCalledWith({ showBorders: true });
  });

  it('shows Robinson loading in the popup too', async () => {
    const user = userEvent.setup();
    renderControls({
      isSmall: true,
      mapSettings: { projection: 'robinson' },
      drawnProjection: 'flat',
      isRobinsonLoading: true,
    });
    await user.click(screen.getByRole('button', { name: 'Map options' }));
    const group = await screen.findByRole('radiogroup', { name: 'Projection' });
    expect(group).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('radio', { name: 'Robinson Loading...' })).toBeChecked();
  });

  it('adds "Country names" last in the popup, and it still works', async () => {
    const user = userEvent.setup();
    const { setMapSettings } = renderControls({
      isSmall: true,
      mapSettings: { showCountryNames: false },
    });
    await user.click(screen.getByRole('button', { name: 'Map options' }));
    const popup = await screen.findByRole('dialog', { name: 'Map options' });
    expect([...popup.querySelectorAll('button')].map((button) => button.textContent)).toEqual([
      'Country borders',
      'Country names',
    ]);
    const countryNames = screen.getByRole('button', { name: 'Country names' });
    expect(countryNames).toHaveAttribute('aria-pressed', 'false');
    await user.click(countryNames);
    expect(setMapSettings).toHaveBeenCalledWith({ showCountryNames: true });
  });

  it('leaves out "Country names" from the popup on a map that cannot show them', async () => {
    const user = userEvent.setup();
    renderControls({ isSmall: true, allowCountryNames: false });
    await user.click(screen.getByRole('button', { name: 'Map options' }));
    await screen.findByRole('radiogroup', { name: 'Projection' });
    expect(screen.queryByRole('button', { name: 'Country names' })).not.toBeInTheDocument();
  });

  // The popup opens centred beside its button, whose middle is 102px down a 176px-tall map. Side by
  // side, the projections and the toggles are each at most 3 rows of 28px with 2 gaps of 4px, plus
  // 4px padding each side: 100px, so it spans 52px to 152px.
  it('puts the projections beside the toggles, short enough for a 176px-tall map', async () => {
    const user = userEvent.setup();
    renderControls({ isSmall: true });
    await user.click(screen.getByRole('button', { name: 'Map options' }));
    const popup = await screen.findByRole('dialog', { name: 'Map options' });
    expect(popup).toHaveClass('flex-row', 'gap-1', 'p-1');
    const projections = screen.getAllByRole('radio');
    expect(projections).toHaveLength(3);
    projections.forEach((projection) => expect(projection).toHaveClass('h-7'));
    const toggles = [...popup.querySelectorAll('button')];
    expect(toggles).toHaveLength(2);
    toggles.forEach((toggle) => expect(toggle).toHaveClass('h-7'));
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
    renderControls({ isSmall: true, mapSettings: { projection: 'globe' } });
    await user.click(screen.getByRole('button', { name: 'Map options' }));
    expect(await screen.findByRole('dialog', { name: 'Map options' })).toHaveClass(
      '[&_button]:focus-visible:ring-ring',
      '[&_button]:focus-visible:ring-offset-2',
      '[&_button]:focus-visible:ring-offset-background',
    );
  });

  // Folded away, the toggles would otherwise give no sign that one of them is on.
  it('turns the "Map options" button blue while a toggle in it is on', () => {
    renderControls({
      isSmall: true,
      mapSettings: { showBorders: true, showCountryNames: false },
    });
    expect(screen.getByRole('button', { name: 'Map options' })).toHaveClass('bg-primary');
  });

  it('turns the "Map options" button blue while the country names are on', () => {
    renderControls({ isSmall: true, mapSettings: { showCountryNames: true } });
    expect(screen.getByRole('button', { name: 'Map options' })).toHaveClass('bg-primary');
  });

  it.each(['robinson', 'globe'] as const)(
    'turns the "Map options" button blue while the map is drawn in %s',
    (projection) => {
      renderControls({ isSmall: true, mapSettings: { projection, showCountryNames: false } });
      expect(screen.getByRole('button', { name: 'Map options' })).toHaveClass('bg-primary');
    },
  );

  it('keeps the "Map options" button grey while every toggle in it is off', () => {
    renderControls({ isSmall: true, mapSettings: { showCountryNames: false } });
    expect(screen.getByRole('button', { name: 'Map options' })).toHaveClass('bg-secondary');
  });
});
