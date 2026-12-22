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
        icon={<PaletteIcon />}
        label="Population"
        options={options}
        description="Pick a field."
      />,
    );
    const button = screen.getByRole('button', { name: 'Population' });
    expect(button).toHaveClass('py-2', 'max-w-60', 'flex', 'gap-2');
    expect(button).toHaveClass('bg-primary');
    expect(button).not.toHaveAttribute('title');
    expect(button).not.toHaveAttribute('aria-label');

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
    render(
      <TransformOptionsPopup
        icon={<PaletteIcon />}
        label="Colour"
        options={options}
        isActive={false}
      />,
    );
    expect(screen.getByRole('button', { name: 'Colour' })).toHaveClass('border-border');
  });

  it('keeps the toolbar look at a smaller button size', () => {
    render(
      <TransformOptionsPopup
        icon={<PaletteIcon />}
        label="Population"
        options={options}
        buttonSize="icon-sm"
      />,
    );
    const button = screen.getByRole('button', { name: 'Population' });
    expect(button).toHaveClass('size-6', 'max-w-60', 'gap-2');
  });

  it('shows only the icon in compact form, named for screen readers, opening to the left', () => {
    render(
      <TransformOptionsPopup
        icon={<PaletteIcon />}
        label="None"
        ariaLabel="Color by"
        showLabelOnButton={false}
        options={options}
        isActive={false}
      />,
    );
    const button = screen.getByRole('button', { name: 'Color by' });
    expect(button).toHaveTextContent('');
    expect(button).toHaveClass('size-8');
    // Matches the zoom buttons beside it, and keeps its name as a tooltip.
    expect(button).toHaveClass('bg-secondary');
    expect(button).toHaveAttribute('title', 'Color by: None');

    fireEvent.click(button);
    expect(screen.getByText('Color By').closest('[data-side]')).toHaveAttribute(
      'data-side',
      'left',
    );
  });

  it("tells a compact button's tooltip what is chosen, keeping the short name for screen readers", () => {
    render(
      <TransformOptionsPopup
        icon={<PaletteIcon />}
        label="Population"
        ariaLabel="Color by"
        showLabelOnButton={false}
        options={options}
        buttonSize="icon-sm"
      />,
    );
    const button = screen.getByRole('button', { name: 'Color by' });
    expect(button).toHaveAttribute('title', 'Color by: Population');
    expect(button).toHaveClass('size-6', 'bg-primary');
  });

  it('draws custom content across the popup in place of the options list', () => {
    render(
      <TransformOptionsPopup icon={<PaletteIcon />} label="Population" description="Pick one.">
        <span>custom content</span>
      </TransformOptionsPopup>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Population' }));
    expect(screen.getByText('Pick one.')).toBeInTheDocument();
    expect(screen.getByText('custom content').parentElement).toHaveClass('col-span-2');
  });

  // tsc -b enforces this, through the @ts-expect-error; the expect only keeps the value in use.
  it('takes options or custom content, not both', () => {
    // @ts-expect-error: a popup lists options or draws custom content, not both.
    const both: React.ComponentProps<typeof TransformOptionsPopup> = {
      icon: <PaletteIcon />,
      label: 'Population',
      options,
      children: <span />,
    };
    expect(both.options).toBe(options);
  });
});
