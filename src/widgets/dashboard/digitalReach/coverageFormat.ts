/** 0.0033 -> "0.33%", 0.046 -> "4.6%", 0.29 -> "29%" */
export function formatShare(share: number): string {
  if (!Number.isFinite(share)) return '-';
  // Don't round a real share to 0% or 100%.
  if (share > 0 && share < 0.0001) return '<0.01%';
  if (share < 1 && share >= 0.995) return '>99%';
  if (share > 0 && share < 0.01) return (share * 100).toFixed(2) + '%';
  if (share < 0.1) return (share * 100).toFixed(1) + '%';
  return Math.round(share * 100) + '%';
}

const SPEAKER_UNITS: [number, string][] = [
  [1e6, 'M'],
  [1e3, 'k'],
];

/** 1_243_492_288 -> "1.24B", 40_500_000 -> "41M", 7_500 -> "8k", 999_600 -> "1M" */
export function formatSpeakers(n: number): string {
  if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
  for (const [size, suffix] of SPEAKER_UNITS) {
    if (n < size) continue;
    const rounded = Math.round(n / size);
    // Avoid "1000k".
    if (rounded >= 1000) return formatSpeakers(rounded * size);
    return rounded + suffix;
  }
  const rounded = Math.round(n);
  return rounded >= 1000 ? formatSpeakers(rounded) : String(rounded);
}

export function formatCount(n: number): string {
  return n.toLocaleString('en-US');
}
