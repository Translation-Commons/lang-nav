import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, Mock, vi } from 'vitest';

import { View } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import DetailsSection, { getDetailsSectionAnchorID } from '../DetailsSection';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

const scrollIntoView = vi.fn();
let navigate: ReturnType<typeof useNavigate>;

const CaptureNavigate: React.FC = () => {
  navigate = useNavigate();
  return null;
};

function renderSection(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <CaptureNavigate />
      <DetailsSection title="Digital Support" startCollapsed={true}>
        Section contents
      </DetailsSection>
    </MemoryRouter>,
  );
}

async function nextFrame() {
  await act(() => new Promise((resolve) => requestAnimationFrame(resolve)));
}

beforeEach(() => {
  (usePageParams as Mock).mockReturnValue(createMockUsePageParams({ view: View.CardList }));
  Element.prototype.scrollIntoView = scrollIntoView;
});

afterEach(() => {
  scrollIntoView.mockReset();
});

describe('DetailsSection', () => {
  it('uses the anchor ID as the heading ID', () => {
    renderSection('/explore');
    expect(screen.getByRole('heading', { name: 'Digital Support' })).toHaveAttribute(
      'id',
      getDetailsSectionAnchorID('Digital Support'),
    );
  });

  it('stays collapsed and in place without a matching hash', async () => {
    renderSection('/explore#details-Other');
    await nextFrame();
    expect(screen.queryByText('Section contents')).toBeNull();
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('opens and scrolls to the section when it mounts with its hash', async () => {
    renderSection('/explore?view=Details#details-Digital%20Support');
    await nextFrame();
    expect(screen.getByText('Section contents')).toBeInTheDocument();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('opens and scrolls when navigated to after it has already rendered', async () => {
    renderSection('/explore');
    await nextFrame();
    expect(scrollIntoView).not.toHaveBeenCalled();

    await act(() => navigate('/explore#' + getDetailsSectionAnchorID('Digital Support')));
    await nextFrame();
    expect(screen.getByText('Section contents')).toBeInTheDocument();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });
});
