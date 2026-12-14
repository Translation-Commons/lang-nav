import { RefObject, useEffect, useRef, useState } from 'react';

import { CoverageMode } from '../columnSpans';

const ANIMATION_MS = 800;

export function useModeProgress(mode: CoverageMode): [number, RefObject<number>] {
  const progressRef = useRef(mode === CoverageMode.Speakers ? 1 : 0);
  const [progress, setProgress] = useState(progressRef.current);

  useEffect(() => {
    const target = mode === CoverageMode.Speakers ? 1 : 0;
    const from = progressRef.current;
    if (from === target) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      progressRef.current = target;
      setProgress(target);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / ANIMATION_MS);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      progressRef.current = from + (target - from) * eased;
      setProgress(progressRef.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [mode]);

  return [progress, progressRef];
}
