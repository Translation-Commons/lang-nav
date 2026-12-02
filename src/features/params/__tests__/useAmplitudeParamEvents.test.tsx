import { act, render } from '@testing-library/react';
import React from 'react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  trackDetailSwitched,
  trackDetailViewed,
  trackEntitySwitched,
  trackFilterChanged,
  trackSortChanged,
  trackViewSwitched,
} from '@shared/lib/amplitude';

import useAmplitudeParamEvents from '../useAmplitudeParamEvents';

vi.mock('@shared/lib/amplitude', () => ({
  trackEntitySwitched: vi.fn(),
  trackViewSwitched: vi.fn(),
  trackSortChanged: vi.fn(),
  trackFilterChanged: vi.fn(),
  trackDetailViewed: vi.fn(),
  trackDetailSwitched: vi.fn(),
}));

const trackers = {
  entity: trackEntitySwitched as ReturnType<typeof vi.fn>,
  view: trackViewSwitched as ReturnType<typeof vi.fn>,
  sort: trackSortChanged as ReturnType<typeof vi.fn>,
  filter: trackFilterChanged as ReturnType<typeof vi.fn>,
  detailViewed: trackDetailViewed as ReturnType<typeof vi.fn>,
  detailSwitched: trackDetailSwitched as ReturnType<typeof vi.fn>,
};

let navigateRef: ((to: string) => void) | null = null;

const Harness: React.FC<{ initialURL: string }> = ({ initialURL }) => (
  <MemoryRouter initialEntries={[initialURL]}>
    <HookHost />
  </MemoryRouter>
);

const HookHost: React.FC = () => {
  const navigate = useNavigate();
  navigateRef = navigate;
  useAmplitudeParamEvents();
  return null;
};

function go(url: string) {
  if (!navigateRef) throw new Error('navigate ref not set');
  act(() => navigateRef!(url));
}

describe('useAmplitudeParamEvents', () => {
  beforeEach(() => {
    Object.values(trackers).forEach((m) => m.mockClear());
    navigateRef = null;
  });

  it('skips emitting on initial mount even with non-default params', () => {
    render(<Harness initialURL="/explore?territoryFilter=ES&view=Table" />);
    expect(trackers.filter).not.toHaveBeenCalled();
    expect(trackers.view).not.toHaveBeenCalled();
  });

  it('emits one explore_filter_changed event per changed filter key', () => {
    render(<Harness initialURL="/explore" />);
    go('/explore?territoryFilter=ES&writingSystemFilter=Latn');
    expect(trackers.filter).toHaveBeenCalledTimes(2);
    const keys = trackers.filter.mock.calls.map((c) => c[0].filter_key).sort();
    expect(keys).toEqual(['territoryFilter', 'writingSystemFilter']);
  });

  it('derives "set" / "cleared" for string filter transitions and carries entity', () => {
    render(<Harness initialURL="/explore" />);
    go('/explore?territoryFilter=ES');
    expect(trackers.filter.mock.calls[0][0]).toMatchObject({
      filter_key: 'territoryFilter',
      filter_value: 'ES',
      filter_action: 'set',
      entity: 'Language',
    });
    trackers.filter.mockClear();
    go('/explore?territoryFilter=');
    expect(trackers.filter.mock.calls[0][0]).toMatchObject({
      filter_key: 'territoryFilter',
      filter_action: 'cleared',
    });
  });

  it('does not emit when only an untracked param (limit) changes', () => {
    render(<Harness initialURL="/explore" />);
    go('/explore?limit=50');
    expect(trackers.filter).not.toHaveBeenCalled();
    expect(trackers.view).not.toHaveBeenCalled();
    expect(trackers.sort).not.toHaveBeenCalled();
    expect(trackers.entity).not.toHaveBeenCalled();
    expect(trackers.detailViewed).not.toHaveBeenCalled();
    expect(trackers.detailSwitched).not.toHaveBeenCalled();
  });

  it('emits explore_view_switched with view and previous_view (defaulting from Cards)', () => {
    render(<Harness initialURL="/explore" />);
    go('/explore?view=Table');
    expect(trackers.view).toHaveBeenCalledTimes(1);
    expect(trackers.view.mock.calls[0][0]).toMatchObject({
      view: 'Table',
      previous_view: 'Cards',
    });
  });

  it('emits explore_entity_switched with entity and previous_entity (defaulting from Language)', () => {
    render(<Harness initialURL="/explore" />);
    go('/explore?entType=Locale');
    expect(trackers.entity).toHaveBeenCalledTimes(1);
    expect(trackers.entity.mock.calls[0][0]).toMatchObject({
      entity: 'Locale',
      previous_entity: 'Language',
    });
  });

  it('emits explore_sort_changed with a directional sort key array', () => {
    render(<Harness initialURL="/explore" />);
    go('/explore?sortBy=Name&sortBehavior=-1');
    expect(trackers.sort).toHaveBeenCalledTimes(1);
    expect(trackers.sort.mock.calls[0][0].sort).toEqual(['name_desc']);
  });

  it('emits explore_detail_viewed when entID goes from undefined to defined', () => {
    render(<Harness initialURL="/explore" />);
    go('/explore?entID=zho');
    expect(trackers.detailViewed).toHaveBeenCalledTimes(1);
    expect(trackers.detailViewed.mock.calls[0][0]).toMatchObject({ entity_id: 'zho' });
    expect(trackers.detailSwitched).not.toHaveBeenCalled();
  });

  it('emits explore_detail_switched with ent and previous_ent when entID changes', () => {
    render(<Harness initialURL="/explore?entID=zho" />);
    go('/explore?entID=spa');
    expect(trackers.detailSwitched).toHaveBeenCalledTimes(1);
    expect(trackers.detailSwitched.mock.calls[0][0]).toMatchObject({
      ent: 'spa',
      previous_ent: 'zho',
    });
    expect(trackers.detailViewed).not.toHaveBeenCalled();
  });

  it('does not emit any detail event when entID is cleared', () => {
    render(<Harness initialURL="/explore?entID=zho" />);
    go('/explore');
    expect(trackers.detailViewed).not.toHaveBeenCalled();
    expect(trackers.detailSwitched).not.toHaveBeenCalled();
  });

  it('emits multiple events when several concepts change in one navigation', () => {
    render(<Harness initialURL="/explore" />);
    go('/explore?view=Map&entID=zho&territoryFilter=ES');
    expect(trackers.view).toHaveBeenCalledTimes(1);
    expect(trackers.filter).toHaveBeenCalledTimes(1);
    expect(trackers.detailViewed).toHaveBeenCalledTimes(1);
  });

  it('does not emit on the first param diff after a pathname change', () => {
    render(<Harness initialURL="/explore?territoryFilter=ES" />);
    // Crossing to a new route should reseed the snapshot, not diff across pages.
    go('/about?territoryFilter=DE');
    expect(trackers.filter).not.toHaveBeenCalled();
  });

  it('detects single additions to array filters as "added"', () => {
    render(<Harness initialURL="/explore?languageScopes=1" />);
    go('/explore?languageScopes=1,2');
    expect(trackers.filter).toHaveBeenCalledTimes(1);
    expect(trackers.filter.mock.calls[0][0]).toMatchObject({
      filter_key: 'languageScopes',
      filter_action: 'added',
    });
  });

  it('detects single removals from array filters as "removed"', () => {
    render(<Harness initialURL="/explore?languageScopes=1,2" />);
    go('/explore?languageScopes=1');
    expect(trackers.filter).toHaveBeenCalledTimes(1);
    expect(trackers.filter.mock.calls[0][0]).toMatchObject({
      filter_key: 'languageScopes',
      filter_action: 'removed',
    });
  });
});
