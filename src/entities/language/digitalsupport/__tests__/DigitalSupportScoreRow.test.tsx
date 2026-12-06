import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import DigitalSupportScoreRow from '../DigitalSupportScoreRow';
import DigitalSupportStatusIcon from '../DigitalSupportStatusIcon';
import { DigitalSupportStatus } from '../DigitalSupportTypes';

function renderRow(props: Partial<React.ComponentProps<typeof DigitalSupportScoreRow>> = {}) {
  return render(
    <ul>
      <DigitalSupportScoreRow
        icon={<DigitalSupportStatusIcon status={DigitalSupportStatus.Partial} />}
        title="Windows 11"
        label="Partially supported"
        score={50}
        {...props}
      >
        <div>Language pack level 1 of 2</div>
      </DigitalSupportScoreRow>
    </ul>,
  );
}

describe('DigitalSupportScoreRow', () => {
  it('starts collapsed and hides the details', () => {
    renderRow();
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Language pack level 1 of 2')).toBeNull();
  });

  it('can start expanded', () => {
    renderRow({ defaultExpanded: true });
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Language pack level 1 of 2')).toBeInTheDocument();
  });

  it('names the status and score in text, not just color', () => {
    renderRow({
      icon: <DigitalSupportStatusIcon status={DigitalSupportStatus.NotSupported} />,
      label: 'Not supported',
      score: 0,
    });
    expect(
      screen.getByRole('button', {
        name: /not supported.*windows 11.*not supported.*0 out of 100/i,
      }),
    ).toBeInTheDocument();
  });

  it('shows a missing score as unavailable rather than 0', () => {
    renderRow({ score: NaN });
    expect(screen.getByRole('button', { name: /no score/i })).toBeInTheDocument();
    expect(screen.queryByText(/out of 100/)).toBeNull();
  });

  it('reveals the details when clicked', async () => {
    const user = userEvent.setup();
    renderRow();

    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Language pack level 1 of 2')).toBeInTheDocument();

    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('can be toggled from the keyboard', async () => {
    const user = userEvent.setup();
    renderRow();

    await user.tab();
    expect(screen.getByRole('button')).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard(' ');
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('points aria-controls at the container holding the details', async () => {
    const user = userEvent.setup();
    const { container } = renderRow();

    await user.click(screen.getByRole('button'));
    const contentId = screen.getByRole('button').getAttribute('aria-controls');
    expect(container.querySelector(`#${CSS.escape(contentId ?? '')}`)?.textContent).toBe(
      'Language pack level 1 of 2',
    );
  });
});
