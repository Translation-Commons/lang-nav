import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import usePageParams from '@features/params/usePageParams';

import { getBaseLanguageData } from '@entities/language/LanguageTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import { CodeColumn, NameColumn } from '../CommonColumns';
import TableExport from '../TableExport';

vi.mock('@features/layers/hovercard/useHoverCard', () => ({
  default: () => ({ hideHoverCard: vi.fn(), showHoverCard: vi.fn() }),
}));
vi.mock('@shared/hooks/useClickOutside', () => ({ useClickOutside: () => React.createRef() }));

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

describe('TableExport', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(usePageParams).mockReturnValue(createMockUsePageParams({}));
  });

  const columns = [CodeColumn, NameColumn];

  const ents = [
    getBaseLanguageData('eng', 'English'),
    getBaseLanguageData('fra', 'French'),
    getBaseLanguageData('spa', 'Spanish'),
  ];

  it('export buttons render correctly', async () => {
    render(<TableExport visibleColumns={columns} ents={ents} />);

    // The options aren't initially visible
    expect(screen.queryByText('Copy TSV')).not.toBeTruthy();
    expect(screen.queryByText('Download CSV')).not.toBeTruthy();

    // Click export button to open the menu
    const button = screen.queryByText('Export');
    expect(button).toBeTruthy();
    act(() => {
      fireEvent.click(button!);
    });

    // Ensure options are now visible
    expect(screen.queryByText('Copy TSV')).toBeTruthy();
    expect(screen.queryByText('Download CSV')).toBeTruthy();
  });

  // Note: Downloading requires too many document APIs not available in jsdom/vitest,
  // so we only test copying to clipboard here.

  it('copies tsv format data to clipboard when Copy TSV is clicked', async () => {
    render(<TableExport visibleColumns={columns} ents={ents} />);

    // Open the menu to show `Copy TSV` option
    act(() => {
      fireEvent.click(screen.getByText('Export'));
    });

    // Clicking on Copy TSV will copy data to clipboard
    // Ensure navigator.clipboard exists in the test environment (jsdom/vitest may not provide it)
    if (!('clipboard' in navigator)) {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: vi.fn().mockResolvedValue(undefined) },
        configurable: true,
      });
    }
    const writeTextSpy = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    const copyTsvOption = screen.getByText('Copy TSV');
    act(() => {
      fireEvent.click(copyTsvOption);
    });
    await waitFor(() => {
      expect(writeTextSpy).toHaveBeenCalledWith(
        'ID\tName\neng\tEnglish\nfra\tFrench\nspa\tSpanish',
      );
    });
  });
});
