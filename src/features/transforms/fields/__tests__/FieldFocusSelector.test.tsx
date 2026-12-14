import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, Mock, vi } from 'vitest';

import { View } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';
import Field from '@features/transforms/fields/Field';
import FieldFocusSelector from '@features/transforms/fields/FieldFocusSelector';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

function renderSelector(view: View, fieldFocus: Field, showLabelOnButton?: boolean) {
  (usePageParams as Mock).mockReturnValue(createMockUsePageParams({ view, fieldFocus }));
  return render(<FieldFocusSelector showLabelOnButton={showLabelOnButton} />);
}

describe('FieldFocusSelector in the toolbar', () => {
  it('shows the chosen field as text and explains labels on the map', () => {
    renderSelector(View.Map, Field.Name);
    const button = screen.getByRole('button', { name: 'Name' });
    expect(button).toHaveClass('max-w-60');
    fireEvent.click(button);
    expect(screen.getByText('Locations will be labeled by this text.')).toBeInTheDocument();
    expect(screen.getByText('Field Focus')).toBeInTheDocument();
  });

  it('explains what the field does in other views', () => {
    renderSelector(View.CardList, Field.Name);
    fireEvent.click(screen.getByRole('button', { name: 'Name' }));
    expect(
      screen.getByText('This text will be included in the display of the entity.'),
    ).toBeInTheDocument();
  });

  it('stays out of the table view, which has its own columns', () => {
    const { container } = renderSelector(View.Table, Field.Name);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('FieldFocusSelector on the map', () => {
  it('is an icon button named for what it does, with the chosen field as its tooltip', () => {
    renderSelector(View.Map, Field.Name, false);
    const button = screen.getByRole('button', { name: 'Label entries by' });
    expect(button).toHaveTextContent('');
    expect(button).toHaveAttribute('title', 'Label entries by: Name');
    fireEvent.click(button);
    expect(screen.getByText('Field Focus')).toBeInTheDocument();
  });

  // The details panel's map shows outside the map view.
  it('shows in any view', () => {
    renderSelector(View.Table, Field.None, false);
    expect(screen.getByRole('button', { name: 'Label entries by' })).toHaveAttribute(
      'title',
      'Label entries by: None',
    );
  });

  it('explains labels on the map, whichever view the map is in', () => {
    renderSelector(View.Table, Field.Name, false);
    fireEvent.click(screen.getByRole('button', { name: 'Label entries by' }));
    expect(screen.getByText('Locations will be labeled by this text.')).toBeInTheDocument();
  });
});
