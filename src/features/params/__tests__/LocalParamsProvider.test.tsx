import { act, render } from '@testing-library/react';
import React from 'react';
import { describe, expect, it } from 'vitest';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import LocalParamsProvider from '../LocalParamsProvider';
import { PageParamsContext, PageParamsContextState } from '../PageParamsContext';
import usePageParams from '../usePageParams';

describe('LocalParamsProvider', () => {
  it('keeps equal array params referentially stable when updated', () => {
    const globalParams = createMockUsePageParams({ pinned: ['eng'] });
    let updateLocalParams: PageParamsContextState['updatePageParams'] | undefined;
    let displayedPinned: string[] | undefined;
    let pinnedConsumerRenders = 0;

    const MemoizedPinnedConsumer = React.memo(function MemoizedPinnedConsumer({
      pinned,
    }: {
      pinned: string[];
    }) {
      pinnedConsumerRenders += 1;
      return <span>{pinned.join(',')}</span>;
    });

    const Consumer = () => {
      const params = usePageParams();
      updateLocalParams = params.updatePageParams;
      displayedPinned = params.pinned;
      return <MemoizedPinnedConsumer pinned={params.pinned} />;
    };

    render(
      <PageParamsContext.Provider value={globalParams}>
        <LocalParamsProvider>
          <Consumer />
        </LocalParamsProvider>
      </PageParamsContext.Provider>,
    );

    expect(pinnedConsumerRenders).toBe(1);
    expect(displayedPinned).toBe(globalParams.pinned);

    act(() => updateLocalParams?.({ pinned: [...globalParams.pinned] }));

    expect(pinnedConsumerRenders).toBe(1);
    expect(displayedPinned).toBe(globalParams.pinned);
  });

  it('updates the array reference when the pinned values actually change', () => {
    const globalParams = createMockUsePageParams({ pinned: ['eng'] });
    let updateLocalParams: PageParamsContextState['updatePageParams'] | undefined;
    let displayedPinned: string[] | undefined;
    let pinnedConsumerRenders = 0;

    const MemoizedPinnedConsumer = React.memo(function MemoizedPinnedConsumer({
      pinned,
    }: {
      pinned: string[];
    }) {
      pinnedConsumerRenders += 1;
      return <span>{pinned.join(',')}</span>;
    });

    const Consumer = () => {
      const params = usePageParams();
      updateLocalParams = params.updatePageParams;
      displayedPinned = params.pinned;
      return <MemoizedPinnedConsumer pinned={params.pinned} />;
    };

    const { getByText } = render(
      <PageParamsContext.Provider value={globalParams}>
        <LocalParamsProvider>
          <Consumer />
        </LocalParamsProvider>
      </PageParamsContext.Provider>,
    );
    const initialPinned = displayedPinned;

    act(() => updateLocalParams?.({ pinned: ['spa'] }));

    expect(displayedPinned).not.toBe(initialPinned);
    expect(displayedPinned).toEqual(['spa']);
    expect(pinnedConsumerRenders).toBe(2);
    expect(getByText('spa')).toBeInTheDocument();
  });

  it('uses local params before overrides and overrides before global params', () => {
    const globalParams = createMockUsePageParams({ pinned: ['global'] });
    const overrides = { pinned: ['override'] };
    let updateLocalParams: PageParamsContextState['updatePageParams'] | undefined;
    let displayedPinned: string[] | undefined;

    const Consumer = () => {
      const params = usePageParams();
      updateLocalParams = params.updatePageParams;
      displayedPinned = params.pinned;
      return <span>{params.pinned.join(',')}</span>;
    };

    const { getByText } = render(
      <PageParamsContext.Provider value={globalParams}>
        <LocalParamsProvider overrides={overrides}>
          <Consumer />
        </LocalParamsProvider>
      </PageParamsContext.Provider>,
    );

    expect(displayedPinned).toBe(overrides.pinned);
    expect(getByText('override')).toBeInTheDocument();

    act(() => updateLocalParams?.({ pinned: ['local'] }));

    expect(displayedPinned).toEqual(['local']);
    expect(getByText('local')).toBeInTheDocument();
  });
});
