import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import useContainerWidth from '@features/map/maplibre/view/useContainerWidth';

type ResizeCallback = (entries: { contentRect: { width: number } }[]) => void;

let reportWidth: (width: number) => void;
const disconnect = vi.fn();

function WidthProbe() {
  const { ref, width } = useContainerWidth();
  return <div ref={ref}>width {width}</div>;
}

describe('useContainerWidth', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: ResizeCallback) {
          reportWidth = (width) => callback([{ contentRect: { width } }]);
        }
        observe() {}
        disconnect = disconnect;
      },
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it('follows the width of the element', () => {
    render(<WidthProbe />);
    act(() => reportWidth(420));
    expect(screen.getByText('width 420')).toBeInTheDocument();
  });

  // A hidden map reports no width; the dots are sized from this, so keep the
  // last real width rather than shrinking them to nothing.
  it('keeps the last width when the element has none', () => {
    render(<WidthProbe />);
    act(() => reportWidth(420));
    act(() => reportWidth(0));
    expect(screen.getByText('width 420')).toBeInTheDocument();
  });

  it('stops observing when unmounted', () => {
    const { unmount } = render(<WidthProbe />);
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});
