import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, Mock, vi } from 'vitest';

import usePageParams from '@features/params/usePageParams';
import Field from '@features/transforms/fields/Field';
import SortPopupCard from '@features/transforms/sorting/SortPopupCard';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

function renderSortCard(props: React.ComponentProps<typeof SortPopupCard> = {}) {
  (usePageParams as Mock).mockReturnValue(createMockUsePageParams({ sortBy: Field.Name }));
  return render(<SortPopupCard {...props} />);
}

describe('SortPopupCard', () => {
  it('shows the sort field as text and opens its options below', () => {
    renderSortCard();
    const button = screen.getByRole('button', { name: 'Name' });
    expect(button).toHaveClass('max-w-60', 'bg-primary');
    expect(button).not.toHaveAttribute('title');
    fireEvent.click(button);
    expect(screen.getByText('Sort By').closest('[data-side]')).toHaveAttribute(
      'data-side',
      'bottom',
    );
  });

  // The digital support table's header.
  it('shows only the icon, outlined and small, without the sort field', () => {
    renderSortCard({ showActive: false, buttonSize: 'icon-sm' });
    const button = screen.getByRole('button');
    const sortFieldText = screen.queryByText(Field.Name);
    expect(sortFieldText === null || sortFieldText.classList.contains('hidden')).toBe(true);
    expect(button).toHaveClass('size-6', 'border-border', 'max-w-60');
    expect(button).not.toHaveAttribute('title');
  });
});
