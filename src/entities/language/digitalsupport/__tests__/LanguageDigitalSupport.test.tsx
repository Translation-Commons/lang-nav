import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, Mock, vi } from 'vitest';

import usePageParams from '@features/params/usePageParams';

import {
  getTechSupport,
  getTestLanguage,
  getWritingSystem,
} from '@entities/tech/digitalSupport/__tests__/DigitalSupportTestLanguages';
import { getDigitalSupportScorecard } from '@entities/tech/digitalSupport/getDigitalSupportScorecard';

import { getDigitalSupportTierLabel } from '@strings/DigitalSupportStrings';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import LanguageDetailsDigitalSupport from '../LanguageDetailsDigitalSupport';
import LanguageDrawerDigitalSupport from '../LanguageDrawerDigitalSupport';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

// Partly supported: one OS at half level, Google Translate and an AI product, no Unicode data
const lang = getTestLanguage({
  booksEst: 50,
  pop: { speaking: {}, writing: {}, overall: 1_000_000 },
  primaryWritingSystem: getWritingSystem('Latn', 1.1),
  techSupport: [
    getTechSupport('win11', { level: 1, maxLevel: 2 }),
    getTechSupport('GTranslate'),
    getTechSupport('Claude'),
  ],
});

function renderWithRouter(ui: React.ReactElement) {
  return render(<MemoryRouter initialEntries={['/details']}>{ui}</MemoryRouter>);
}

beforeEach(() => {
  (usePageParams as Mock).mockReturnValue(createMockUsePageParams({}));
});

describe('LanguageDrawerDigitalSupport', () => {
  it('shows one row per tier with the same scores as the scorecard', () => {
    renderWithRouter(<LanguageDrawerDigitalSupport lang={lang} />);

    getDigitalSupportScorecard(lang).forEach(({ tier, score }) => {
      const row = screen.getByText(getDigitalSupportTierLabel(tier)).closest('div');
      expect(row).not.toBeNull();
      expect(within(row as HTMLElement).getByText(score.toFixed(0))).toBeInTheDocument();
    });
  });

  it('keeps factor-level details out of the drawer', () => {
    renderWithRouter(<LanguageDrawerDigitalSupport lang={lang} />);
    expect(screen.queryByText(/Windows 11/)).toBeNull();
    expect(screen.queryByRole('button', { expanded: false })).toBeNull();
  });

  it('links to the Digital Support section of the language details', () => {
    renderWithRouter(<LanguageDrawerDigitalSupport lang={lang} />);

    const href = screen
      .getByRole('link', { name: /view digital support details/i })
      .getAttribute('href');
    const url = new URL(href ?? '', 'https://langnav.org');
    expect(url.pathname).toBe('/details');
    expect(url.searchParams.get('cmpID')).toBe(lang.ID);
    expect(url.hash).toBe('#details-Digital%20Support');
  });
});

describe('LanguageDetailsDigitalSupport', () => {
  it('shows every tier expanded with its categories collapsed', () => {
    renderWithRouter(<LanguageDetailsDigitalSupport lang={lang} startCollapsed={false} />);

    getDigitalSupportScorecard(lang).forEach(({ tier }) => {
      expect(
        screen.getByRole('button', { name: new RegExp(getDigitalSupportTierLabel(tier)) }),
      ).toHaveAttribute('aria-expanded', 'true');
    });
    expect(screen.getByRole('button', { name: /operating systems/i })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(screen.queryByText('Windows 11')).toBeNull();
  });

  it('uses the same tier scores as the drawer', () => {
    const { unmount } = renderWithRouter(<LanguageDrawerDigitalSupport lang={lang} />);
    const drawerScores = screen
      .getAllByText(/out of 100/)
      .map((el) => el.parentElement?.textContent);
    unmount();

    renderWithRouter(<LanguageDetailsDigitalSupport lang={lang} startCollapsed={false} />);
    const detailsTierScores = getDigitalSupportScorecard(lang).map(
      ({ tier }) =>
        screen.getByRole('button', { name: new RegExp(getDigitalSupportTierLabel(tier)) })
          .textContent,
    );
    drawerScores.forEach((score, i) => expect(detailsTierScores[i]).toContain(score));
  });

  it('marks AI categories as left out of the group score', () => {
    renderWithRouter(<LanguageDetailsDigitalSupport lang={lang} startCollapsed={false} />);
    expect(
      screen.getByRole('button', { name: /ai knowledge tools.*not in group score/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /operating systems/i }).textContent).not.toMatch(
      /not in group score/i,
    );
  });

  it('expands a category into its factors with their support status and score', async () => {
    const user = userEvent.setup();
    renderWithRouter(<LanguageDetailsDigitalSupport lang={lang} startCollapsed={false} />);

    await user.click(screen.getByRole('button', { name: /operating systems/i }));

    expect(
      screen.getByRole('button', {
        name: /partially supported.*windows 11.*partially supported.*50 out of 100/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /not supported.*android.*not supported.*0 out of 100/i }),
    ).toBeInTheDocument();
  });

  it('explains a factor score with its evidence and source', async () => {
    const user = userEvent.setup();
    renderWithRouter(<LanguageDetailsDigitalSupport lang={lang} startCollapsed={false} />);

    await user.click(screen.getByRole('button', { name: /documentation/i }));
    const books = screen.getByRole('button', { name: /books published annually/i });
    expect(books).toHaveTextContent('50 books a year');

    await user.click(books);
    expect(books).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/books published annually in a given language/i)).toBeInTheDocument();
    expect(screen.getByText('Books per million speakers:')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /wikipedia\.org/i })).toBeInTheDocument();
  });

  it('flags missing data as unknown instead of a gap', async () => {
    const user = userEvent.setup();
    renderWithRouter(
      <LanguageDetailsDigitalSupport
        lang={getTestLanguage({ techSupport: [] })}
        startCollapsed={false}
      />,
    );

    await user.click(screen.getByRole('button', { name: /^.*display/i }));
    expect(
      screen.getByRole('button', { name: /unknown.*unicode encoding.*no writing system data/i }),
    ).toHaveTextContent('—');
  });

  it('collapses and expands tiers from the keyboard', async () => {
    const user = userEvent.setup();
    renderWithRouter(<LanguageDetailsDigitalSupport lang={lang} startCollapsed={false} />);

    const communication = screen.getByRole('button', { name: /communication/i });
    communication.focus();
    await user.keyboard('{Enter}');
    expect(communication).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: /keyboards/i })).toBeNull();

    await user.keyboard(' ');
    expect(communication).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: /keyboards/i })).toBeInTheDocument();
  });
});
