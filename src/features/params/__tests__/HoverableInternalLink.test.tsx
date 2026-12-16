import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import LangNavPageName from '@pages/LangNavPageName';

import { EntityType } from '@entities/types/EntityTypes';

import HoverableInternalLink from '../HoverableInternalLink';

describe('HoverableInternalLink', () => {
  it('renders an internal link with the requested destination and hover content', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <HoverableInternalLink
          page={LangNavPageName.Explore}
          params={{ languageFilter: 'eng', entType: EntityType.Locale }}
          hoverContent="Locale population details"
        >
          English locales
        </HoverableInternalLink>
      </MemoryRouter>,
    );

    const link = screen.getByRole('link', { name: 'English locales' });
    expect(link).toHaveAttribute('href');
    const destination = new URL(link.getAttribute('href') ?? '', 'https://langnav.org');
    expect(destination.pathname).toBe('/explore');
    expect(destination.searchParams.get('languageFilter')).toBe('eng');
    expect(destination.searchParams.get('entType')).toBe(EntityType.Locale);

    await user.hover(link);
    expect(await screen.findByText('Locale population details')).toBeInTheDocument();
  });

  it('supports opening the link in a new tab', () => {
    render(
      <MemoryRouter>
        <HoverableInternalLink newWindow>External destination</HoverableInternalLink>
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'External destination' })).toHaveAttribute(
      'target',
      '_blank',
    );
  });
});
