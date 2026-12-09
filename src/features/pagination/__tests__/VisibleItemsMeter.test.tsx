import { render, screen } from '@testing-library/react';
import { describe, expect, it, Mock, vi } from 'vitest';

import VisibleItemsMeter from '@features/pagination/VisibleItemsMeter';
import { View } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';

import { EntityData } from '@entities/types/EntityTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));
vi.mock('@features/transforms/filtering/useAllFilters', () => ({ default: () => () => true }));
vi.mock('@features/pagination/PaginationControls', () => ({
  default: () => <div>page buttons</div>,
}));

const languages = Array.from({ length: 450 }, (_, index) => ({ ID: `l${index}` }) as EntityData);

function renderMeter(props: Partial<React.ComponentProps<typeof VisibleItemsMeter>> = {}) {
  (usePageParams as Mock).mockReturnValue(
    createMockUsePageParams({ view: View.Map, limit: 200, page: 1 }),
  );
  return render(<VisibleItemsMeter ents={languages} {...props} />);
}

describe('VisibleItemsMeter', () => {
  it('counts the current page out of all results, with page buttons, by default', () => {
    const { container } = renderMeter();
    expect(container).toHaveTextContent('Showing up to of 450 results.');
    expect(screen.getByText('page buttons')).toBeInTheDocument();
  });

  // The map's limit applies to whatever is in view, so there are no pages to step through.
  it('says the limit counts what is in the map view, without page buttons', () => {
    const { container } = renderMeter({ isLimitPerMapView: true });
    expect(container).toHaveTextContent('Showing up to results in the map view, out of 450.');
    expect(screen.queryByText('page buttons')).not.toBeInTheDocument();
  });
});
