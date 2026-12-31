import { render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SelectionBehavior } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';
import Field from '@features/transforms/fields/Field';

import { LanguageData } from '@entities/language/LanguageTypes';
import { LanguageISOStatus } from '@entities/language/vitality/VitalityTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import { getMockLanguages } from '../../transforms/filtering/__tests__/mockLanguagesForFilterTest.test';
import EntityTable from '../InteractiveEntityTable';
import TableColumn from '../TableColumn';
import TableID from '../TableID';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

describe('InteractiveEntityTable', () => {
  const languages = getMockLanguages();
  const columns: TableColumn<LanguageData>[] = [
    { key: 'Name', render: (language) => language.nameDisplay, field: Field.Name },
    { key: 'Code', render: (language) => language.codeDisplay, field: Field.Code },
  ];

  beforeEach(() => {
    vi.mocked(usePageParams).mockReturnValue(createMockUsePageParams({ sortBy: Field.Name }));
  });

  const renderTable = () =>
    render(<EntityTable ents={languages} columns={columns} tableID={TableID.Languages} />);

  const expectRenderedLanguageNames = async (expectedNames: string[]) => {
    await waitFor(() => {
      const names = screen
        .getAllByRole('row')
        .slice(1)
        .map((row) => within(row).getAllByRole('cell')[1].textContent?.trim());
      expect(names).toEqual(expectedNames);
    });
  };

  it('renders the filtered language rows from the provided entities', async () => {
    renderTable();

    await expectRenderedLanguageNames([
      'Chinese',
      'English',
      'Esperanto',
      'French',
      'German',
      'Italian',
      'Russian',
      'Spanish',
    ]);
  });

  it('renders only languages matching the active vitality filter', async () => {
    vi.mocked(usePageParams).mockReturnValue(
      createMockUsePageParams({
        sortBy: Field.Name,
        isoStatus: [LanguageISOStatus.Living],
      }),
    );

    renderTable();

    await expectRenderedLanguageNames(['English', 'Spanish']);
  });

  it('renders rows matching the active name search', async () => {
    vi.mocked(usePageParams).mockReturnValue(
      createMockUsePageParams({
        sortBy: Field.Name,
        searchString: 'span',
      }),
    );

    renderTable();

    await expectRenderedLanguageNames(['Spanish']);
  });

  it('Selection: Shows rows first', async () => {
    vi.mocked(usePageParams).mockReturnValue(
      createMockUsePageParams({
        sortBy: Field.Name,
        pinned: ['spa', 'ita'],
        languageFamilyFilter: 'Indo-European [ine]',
      }),
    );

    renderTable();

    await expectRenderedLanguageNames([
      'Italian',
      'Spanish',
      'English',
      'French',
      'German',
      'Russian',
    ]);
  });

  it('Selection: Filter only', async () => {
    vi.mocked(usePageParams).mockReturnValue(
      createMockUsePageParams({
        sortBy: Field.Name,
        pinned: ['spa', 'ita'],
        languageFamilyFilter: 'Indo-European [ine]',
        selectionBehavior: SelectionBehavior.FilterOnly,
      }),
    );

    renderTable();

    await expectRenderedLanguageNames(['Italian', 'Spanish']);
  });

  it('Selection: Filtering out', async () => {
    vi.mocked(usePageParams).mockReturnValue(
      createMockUsePageParams({
        sortBy: Field.Name,
        pinned: ['spa', 'ita'],
        languageFamilyFilter: 'Indo-European [ine]',
        selectionBehavior: SelectionBehavior.FilterOut,
      }),
    );

    renderTable();

    await expectRenderedLanguageNames(['English', 'French', 'German', 'Russian']);
  });

  it('Selection: No sorting or filtering (no change to order)', async () => {
    vi.mocked(usePageParams).mockReturnValue(
      createMockUsePageParams({
        sortBy: Field.Name,
        pinned: ['spa', 'ita'],
        languageFamilyFilter: 'Indo-European [ine]',
        selectionBehavior: SelectionBehavior.OnlyAnnotations,
      }),
    );

    renderTable();

    await expectRenderedLanguageNames([
      'English',
      'French',
      'German',
      'Italian',
      'Russian',
      'Spanish',
    ]);
  });
});
