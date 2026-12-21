import { fireEvent, render, screen } from '@testing-library/react';
import React, { useContext } from 'react';
import { afterEach, beforeEach, describe, expect, it, Mock, vi } from 'vitest';

import useLocalStorageParams from '@features/params/LocalStorageParams';
import { PageParamsContext } from '@features/params/PageParamsContext';
import usePageParams from '@features/params/usePageParams';

import { EntityType } from '@entities/types/EntityTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import ViewMap from '../ViewMap';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));
vi.mock('@features/transforms/filtering/useFilteredEntities', () => ({
  default: () => ({
    filteredEntities: [{ ID: 'fra' }],
    allEntities: [{ ID: 'fra' }, { ID: 'deu' }],
  }),
}));
vi.mock('@features/pagination/usePagination', () => ({
  default: () => ({ getCurrentEntities: (entities: unknown[]) => entities }),
}));
vi.mock('@features/pagination/VisibleItemsMeter', () => ({
  default: ({ showPageControls = true }: { showPageControls?: boolean }) => (
    <div>meter {showPageControls ? 'counts the list' : 'counts the map view'}</div>
  ),
}));
vi.mock('@features/map/EntityMap', () => ({ default: () => <div>old map</div> }));
vi.mock('@features/map/maplibre/MapLibreEntityMap', () => ({
  default: ({
    entities,
    mapName,
    allowCountryNames,
  }: {
    entities: { ID: string }[];
    mapName?: string;
    allowCountryNames?: boolean;
  }) => (
    <div>
      new map of {entities.map((ent) => ent.ID).join()}, named {mapName}
      {allowCountryNames && ', with country names'}
    </div>
  ),
}));

const TOGGLE_NAME = 'Use the new map (beta)';

function renderView(showNewMap: boolean) {
  const setShowNewMap = vi.fn();
  (usePageParams as Mock).mockReturnValue(
    createMockUsePageParams({ entType: EntityType.Language, showNewMap, setShowNewMap }),
  );
  render(<ViewMap />);
  return setShowNewMap;
}

describe('ViewMap beta toggle', () => {
  it('shows the old map when the toggle is off', () => {
    renderView(false);
    expect(screen.getByText('old map')).toBeInTheDocument();
    expect(screen.queryByText(/new map of/)).not.toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: TOGGLE_NAME })).not.toBeChecked();
  });

  it('turns the new map on', () => {
    const setShowNewMap = renderView(false);
    fireEvent.click(screen.getByRole('checkbox', { name: TOGGLE_NAME }));
    expect(setShowNewMap).toHaveBeenCalledWith(true);
  });

  it('shows the new map of the filtered entities when it is on', () => {
    renderView(true);
    expect(screen.getByText('new map of fra, named main, with country names')).toBeInTheDocument();
    expect(screen.queryByText('old map')).not.toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: TOGGLE_NAME })).toBeChecked();
  });

  it('turns the new map back off', () => {
    const setShowNewMap = renderView(true);
    fireEvent.click(screen.getByRole('checkbox', { name: TOGGLE_NAME }));
    expect(setShowNewMap).toHaveBeenCalledWith(false);
  });

  it('counts the limit per map view on the new map, which limits what is in view', () => {
    renderView(true);
    expect(screen.getByText('meter counts the map view')).toBeInTheDocument();
  });

  it('counts the limit over the whole list on the old map', () => {
    renderView(false);
    expect(screen.getByText('meter counts the list')).toBeInTheDocument();
  });

  it('is offered only on maps that can be drawn', () => {
    (usePageParams as Mock).mockReturnValue(
      createMockUsePageParams({ entType: EntityType.Keyboard }),
    );
    render(<ViewMap />);
    expect(screen.queryByRole('checkbox', { name: TOGGLE_NAME })).not.toBeInTheDocument();
  });
});

// One stored setting shared by the toggle and the map, as PageParamsProvider does in the app.
function StoredParamsProvider({ children }: React.PropsWithChildren) {
  const value = {
    ...createMockUsePageParams({ entType: EntityType.Language }),
    ...useLocalStorageParams(),
  };
  return <PageParamsContext.Provider value={value}>{children}</PageParamsContext.Provider>;
}

// The real stored setting, with private browsing blocking localStorage.
describe('ViewMap beta toggle with storage blocked', () => {
  beforeEach(() => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    (usePageParams as Mock).mockImplementation(() => useContext(PageParamsContext));
  });
  afterEach(() => vi.restoreAllMocks());

  it('starts on the new map and switches to the old one for the session', () => {
    render(
      <StoredParamsProvider>
        <ViewMap />
      </StoredParamsProvider>,
    );
    expect(screen.getByText(/new map of/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('checkbox', { name: TOGGLE_NAME }));
    expect(screen.getByText('old map')).toBeInTheDocument();
  });
});
