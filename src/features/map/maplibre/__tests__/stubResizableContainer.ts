import { vi } from 'vitest';

// A ResizeObserver that reports the given width, then whatever width the test resizes to.
export function stubResizableContainer(width: number) {
  let report: (newWidth: number) => void = () => {};
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private callback: ResizeObserverCallback) {}
      observe() {
        report = (newWidth) =>
          this.callback([{ contentRect: { width: newWidth } }] as never, this as never);
        report(width);
      }
      disconnect() {}
    },
  );
  return (newWidth: number) => report(newWidth);
}
