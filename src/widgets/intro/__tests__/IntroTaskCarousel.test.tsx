import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import IntroTaskCarousel from '../IntroTaskCarousel';

function renderCarousel() {
  render(
    <MemoryRouter>
      <IntroTaskCarousel />
    </MemoryRouter>,
  );
}

describe('IntroTaskCarousel', () => {
  it('links each task to the explore page with the matching language focus preset', () => {
    renderCarousel();

    const hrefs = screen
      .getAllByRole('link', { hidden: true })
      .map((link) => [link.textContent, decodeURIComponent(link.getAttribute('href') ?? '')]);
    expect(hrefs).toEqual([
      ['Browse Languages', '/explore'],
      [
        'Explore Regions',
        '/explore?languageScopes=3&languageUses=7,6,5,0&populationFocus=speaking&entType=Locale&territoryFilter=India+[IN]',
      ],
      [
        'View Digital Support',
        '/explore?languageSource=CLDR&populationFocus=writing&cldrCoverage=4,3,2&fieldFocus=CLDR+Coverage&view=Chart',
      ],
      [
        'Browse Writing Systems',
        '/explore?languageSource=ISO&languageUses=7,6,3&populationFocus=writing&entType=Writing+System',
      ],
      [
        'Find Supported Languages',
        '/explore?languageSource=CLDR&populationFocus=writing&cldrCoverage=4,3,2&fieldFocus=CLDR+Coverage&entType=Locale&view=Table',
      ],
      ['Explore Language Families', '/explore?languageScopes=[]&view=Hierarchy'],
    ]);
  });

  it('renders a described preview illustration on every slide', () => {
    renderCarousel();

    const slides = screen.getAllByRole('group', { hidden: true });
    expect(slides).toHaveLength(6);
    slides.forEach((slide) =>
      expect(within(slide).getByRole('img', { hidden: true })).toHaveAccessibleName(),
    );
  });

  it('keeps only the current slide reachable by keyboard', () => {
    renderCarousel();

    const slides = screen.getAllByRole('group', { hidden: true });
    expect(slides.map((slide) => slide.hasAttribute('inert'))).toEqual([
      false,
      true,
      true,
      true,
      true,
      true,
    ]);
  });

  it('moves the current dot when Next or a dot is clicked', async () => {
    renderCarousel();
    const currentDot = () =>
      screen.getAllByRole('button', { name: /^Show / }).find((dot) => dot.ariaCurrent === 'true');

    expect(currentDot()).toHaveAccessibleName('Show Explore a language');

    await userEvent.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(currentDot()).toHaveAccessibleName('Show Find Languages in a Region');

    await userEvent.click(screen.getByRole('button', { name: 'Show Explore Writing Systems' }));
    expect(currentDot()).toHaveAccessibleName('Show Explore Writing Systems');
  });
});
