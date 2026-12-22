import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderControls } from './renderControls';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

async function openProjections(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Projection' }));
  return screen.findByRole('radiogroup', { name: 'Projection' });
}

describe('MapLibreControls projection picker', () => {
  it.each([
    ['flat', 'Projection: Flat', 'bg-secondary'],
    ['robinson', 'Projection: Robinson', 'bg-primary'],
    ['globe', 'Projection: Globe', 'bg-primary'],
  ] as const)('drawn %s, it is an icon titled "%s" in %s', (projection, title, colour) => {
    renderControls({ mapSettings: { projection } });
    const button = screen.getByRole('button', { name: 'Projection' });
    expect(button).toHaveTextContent('');
    expect(button).toHaveAttribute('title', title);
    expect(button).toHaveClass(colour);
  });

  it('shows the projection drawn when Robinson could not load', async () => {
    const user = userEvent.setup();
    renderControls({ mapSettings: { projection: 'robinson' }, drawnProjection: 'flat' });
    expect(screen.getByRole('button', { name: 'Projection' })).toHaveAttribute(
      'title',
      'Projection: Flat',
    );
    await openProjections(user);
    expect(screen.getByRole('radio', { name: 'Flat' })).toHaveAttribute('aria-checked', 'true');
  });

  it('shows the choice before the map first draws', () => {
    renderControls({ mapSettings: { projection: 'robinson' }, drawnProjection: null });
    expect(screen.getByRole('button', { name: 'Projection' })).toHaveAttribute(
      'title',
      'Projection: Robinson',
    );
  });

  it('opens over the map with Flat, Robinson marked experimental, then Globe', async () => {
    const user = userEvent.setup();
    renderControls({ mapSettings: { projection: 'globe' } });
    const group = await openProjections(user);
    expect(group.closest('[data-side]')).toHaveAttribute('data-side', 'left');
    const radios = screen.getAllByRole('radio');
    expect(radios.map((radio) => radio.textContent)).toEqual([
      'Flat',
      'Robinson Experimental',
      'Globe',
    ]);
    expect(radios.map((radio) => radio.getAttribute('aria-checked'))).toEqual([
      'false',
      'false',
      'true',
    ]);
  });

  it('chooses a projection on click', async () => {
    const user = userEvent.setup();
    const { chooseProjection } = renderControls();
    await openProjections(user);
    await user.click(screen.getByRole('radio', { name: /Robinson/ }));
    expect(chooseProjection).toHaveBeenCalledWith('robinson');
  });

  it('moves between projections with the arrow keys', async () => {
    const user = userEvent.setup();
    const { chooseProjection } = renderControls();
    await openProjections(user);
    const flat = screen.getByRole('radio', { name: 'Flat' });
    await waitFor(() => expect(flat).toHaveFocus());
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: /Robinson/ })).toHaveFocus();
    expect(chooseProjection).toHaveBeenCalledWith('robinson');
  });

  // The radios aren't buttons, so they need their own copy of the column's focus ring.
  it('rings a focused projection with a gap, like the buttons', async () => {
    const user = userEvent.setup();
    renderControls();
    await openProjections(user);
    screen
      .getAllByRole('radio')
      .forEach((radio) =>
        expect(radio).toHaveClass(
          'focus-visible:ring-ring',
          'focus-visible:ring-offset-2',
          'focus-visible:ring-offset-background',
        ),
      );
  });

  // The radio follows the choice while the map still draws the old projection.
  it('marks Robinson as loading, and the group as busy, while it loads', async () => {
    const user = userEvent.setup();
    renderControls({
      mapSettings: { projection: 'robinson' },
      drawnProjection: 'flat',
      isRobinsonLoading: true,
    });
    const group = await openProjections(user);
    expect(group).toHaveAttribute('aria-busy', 'true');
    const robinson = screen.getByRole('radio', { name: 'Robinson Loading...' });
    expect(robinson).toHaveAttribute('aria-checked', 'true');
    expect(robinson.querySelector('svg')).toHaveClass('animate-spin', 'motion-reduce:animate-none');
    expect(robinson.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('is not busy once Robinson has loaded', async () => {
    const user = userEvent.setup();
    renderControls({ mapSettings: { projection: 'robinson' } });
    const group = await openProjections(user);
    expect(group).not.toHaveAttribute('aria-busy');
    expect(screen.getByRole('radio', { name: 'Robinson Experimental' })).toBeInTheDocument();
  });
});
