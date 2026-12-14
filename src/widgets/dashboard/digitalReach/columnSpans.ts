import { CoverageData } from './coverageData';

export enum CoverageMode {
  Languages = 'languages',
  Speakers = 'speakers',
}

export function getColumnSpans(
  data: CoverageData,
  mode: CoverageMode,
): { x: Float64Array; w: Float64Array } {
  const n = data.languages.length;
  const x = new Float64Array(n);
  const w = new Float64Array(n);
  if (mode === CoverageMode.Languages || data.totalSpeakers <= 0) {
    for (let i = 0; i < n; i++) {
      x[i] = i / n;
      w[i] = 1 / n;
    }
    return { x, w };
  }
  let cumulative = 0;
  data.languages.forEach(({ pop }, i) => {
    x[i] = cumulative / data.totalSpeakers;
    w[i] = pop / data.totalSpeakers;
    cumulative += pop;
  });
  return { x, w };
}

export function getColumnAt(spans: { x: Float64Array }, position: number): number {
  const { x } = spans;
  if (x.length === 0 || position < 0 || position > 1) return -1;
  let lo = 0;
  let hi = x.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (x[mid] <= position) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}
