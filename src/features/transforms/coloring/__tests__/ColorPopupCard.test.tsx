import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, Mock, vi } from 'vitest';

import { View } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';
import ColorPopupCard from '@features/transforms/coloring/ColorPopupCard';
import Field from '@features/transforms/fields/Field';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

function renderColorCard(view: View, colorBy: Field, showLabelOnButton?: boolean) {
  (usePageParams as Mock).mockReturnValue(createMockUsePageParams({ view, colorBy }));
  return render(<ColorPopupCard showLabelOnButton={showLabelOnButton} />);
}

function expectColourOptions() {
  ['Color By', 'Color Gradient', 'Axis Scale'].forEach((option) =>
    expect(screen.getByText(option)).toBeInTheDocument(),
  );
}

describe('ColorPopupCard in the toolbar', () => {
  it('shows the colouring field as text and opens the three colour options', () => {
    renderColorCard(View.Map, Field.Population);
    const button = screen.getByRole('button', { name: 'Population' });
    expect(button).toHaveClass('max-w-60', 'bg-primary');
    fireEvent.click(button);
    expectColourOptions();
  });

  it('is outlined when not colouring', () => {
    renderColorCard(View.Map, Field.None);
    expect(screen.getByRole('button')).toHaveClass('border-border');
  });

  it.each([View.Table, View.Reports])('stays out of the %s view', (view) => {
    const { container } = renderColorCard(view, Field.Population);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('ColorPopupCard on the map', () => {
  it('is an icon button named "Color by" that opens the same three options', () => {
    renderColorCard(View.Map, Field.Population, false);
    const button = screen.getByRole('button', { name: 'Color by' });
    expect(button).toHaveTextContent('');
    expect(button).toHaveAttribute('title', 'Color by: Population');
    fireEvent.click(button);
    expectColourOptions();
  });

  // The card list panel's map shows outside the map view.
  it('shows outside the map view', () => {
    renderColorCard(View.Reports, Field.None, false);
    expect(screen.getByRole('button', { name: 'Color by' })).toBeInTheDocument();
  });
});
