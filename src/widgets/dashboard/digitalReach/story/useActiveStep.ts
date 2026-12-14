import { RefObject, useEffect, useRef, useState } from 'react';

import { useMediaQuery } from '@shared/hooks/useMediaQuery';

export function useStickyTop(chartRef: RefObject<HTMLElement | null>): number {
  const isWide = useMediaQuery('(min-width: 1024px)');
  const [chartHeight, setChartHeight] = useState(0);
  useEffect(() => {
    const el = chartRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setChartHeight(entry.target.getBoundingClientRect().height),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [chartRef]);
  return isWide ? 24 : chartHeight + 8;
}

export function useActiveStep(
  itemRefs: RefObject<(HTMLElement | null)[]>,
  textRefs: RefObject<(HTMLElement | null)[]>,
  deps: unknown[],
): number {
  const [active, setActive] = useState(-1);
  const activeRef = useRef(-1);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let next = -1;
      itemRefs.current.forEach((item, i) => {
        const text = textRefs.current[i];
        if (!item || !text) return;
        if (text.getBoundingClientRect().top - item.getBoundingClientRect().top > 0.5) next = i;
      });
      if (next === activeRef.current) return;
      activeRef.current = next;
      setActive(next);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // The app scrolls in its own container, so use the capture phase.
    window.addEventListener('scroll', schedule, { capture: true, passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      window.removeEventListener('scroll', schedule, { capture: true });
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [itemRefs, textRefs, ...deps]);

  return active;
}
