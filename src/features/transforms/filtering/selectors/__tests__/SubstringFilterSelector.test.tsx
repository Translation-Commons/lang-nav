import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, Mock, vi } from 'vitest';

import { PageParams } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import SubstringFilterSelector from '../SubstringFilterSelector';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

describe('SubstringFilterSelector', () => {
  let updatePageParams: (params: Partial<PageParams>) => void;

  beforeEach(() => {
    vi.useFakeTimers();
    const mockUsePageParams = createMockUsePageParams({ searchString: 'Yoruba' });
    (usePageParams as Mock).mockReturnValue(mockUsePageParams);
    updatePageParams = mockUsePageParams.updatePageParams;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('does not update the URL on mount when the search is unchanged', () => {
    render(<SubstringFilterSelector />);
    act(() => vi.advanceTimersByTime(1000));
    expect(updatePageParams).not.toHaveBeenCalled();
  });

  it('updates the URL after typing settles', () => {
    render(<SubstringFilterSelector />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Yor' } });

    act(() => vi.advanceTimersByTime(299));
    expect(updatePageParams).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(updatePageParams).toHaveBeenCalledWith({ searchString: 'Yor' });
  });
});
