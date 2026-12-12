import { fireEvent, render, screen } from '@testing-library/react';
import { PaletteIcon } from 'lucide-react';
import { describe, expect, it } from 'vitest';

import TransformOptionsPopup from '@features/transforms/TransformOptionsPopup';

const options = { 'Color By': <span>colour field</span>, 'Axis Scale': <span>scale</span> };

describe('TransformOptionsPopup', () => {
  // The toolbar's look must not change, since the screenshot tests can't run on every machine.
  it('keeps the toolbar button: its label as text, at the toolbar size', () => {
    render(
      <TransformOptionsPopup
        label={
          <>
            <PaletteIcon />
            Population
          </>
        }
        options={options}
        description="Pick a field."
      />,
    );
    const button = screen.getByRole('button', { name: 'Population' });
    expect(button).toHaveClass('py-2', 'max-w-60', 'rounded-md', 'flex', 'items-center', 'gap-2');
    expect(button).toHaveClass('bg-primary');

    fireEvent.click(button);
    expect(screen.getByText('Pick a field.')).toBeInTheDocument();
    expect(screen.getByText('Color By')).toBeInTheDocument();
    expect(screen.getByText('Axis Scale')).toBeInTheDocument();
    expect(screen.getByText('Color By').closest('[data-side]')).toHaveAttribute(
      'data-side',
      'bottom',
    );
  });

  it('keeps the outlined toolbar button when nothing is chosen', () => {
    render(<TransformOptionsPopup label="Colour" options={options} isActive={false} />);
    expect(screen.getByRole('button', { name: 'Colour' })).toHaveClass('border-border');
  });

  it('shows only the icon in compact form, named for screen readers, opening to the left', () => {
    render(
      <TransformOptionsPopup
        label={<PaletteIcon />}
        compactLabel="Color by"
        options={options}
        isActive={false}
      />,
    );
    const button = screen.getByRole('button', { name: 'Color by' });
    expect(button).toHaveTextContent('');
    expect(button).toHaveClass('size-8');
    // Matches the zoom buttons beside it, and keeps its name as a tooltip.
    expect(button).toHaveClass('bg-secondary');
    expect(button).toHaveAttribute('title', 'Color by');

    fireEvent.click(button);
    expect(screen.getByText('Color By').closest('[data-side]')).toHaveAttribute(
      'data-side',
      'left',
    );
  });
});
