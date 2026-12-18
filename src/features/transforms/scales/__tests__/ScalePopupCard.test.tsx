import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, Mock, vi } from 'vitest';

import { View } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';
import Field from '@features/transforms/fields/Field';
import ScalePopupCard from '@features/transforms/scales/ScalePopupCard';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

function renderScaleCard(view: View, scaleBy: Field) {
  (usePageParams as Mock).mockReturnValue(createMockUsePageParams({ view, scaleBy }));
  return render(<ScalePopupCard />);
}

describe('ScalePopupCard', () => {
  it('shows the scaling field as text and opens its options below', () => {
    renderScaleCard(View.Map, Field.Population);
    const button = screen.getByRole('button', { name: 'Population' });
    expect(button).toHaveClass('max-w-60', 'bg-primary');
    expect(button).not.toHaveAttribute('title');
    fireEvent.click(button);
    expect(screen.getByText('Scale By').closest('[data-side]')).toHaveAttribute(
      'data-side',
      'bottom',
    );
  });

  it('is outlined with the field text hidden when not scaling', () => {
    renderScaleCard(View.Chart, Field.None);
    expect(screen.getByRole('button')).toHaveClass('border-border');
    expect(screen.getByText(Field.None)).toHaveClass('hidden');
  });

  it('stays out of views without sizes', () => {
    const { container } = renderScaleCard(View.Table, Field.Population);
    expect(container).toBeEmptyDOMElement();
  });
});
