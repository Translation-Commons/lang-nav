export function formatShare(share: number): string {
  if (!Number.isFinite(share)) return '-';
  // Don't round a real share to 0% or 100%.
  if (share > 0 && share < 0.0001) return '<0.01%';
  if (share < 1 && share >= 0.995) return '>99%';
  if (share > 0 && share < 0.01) return (share * 100).toFixed(2) + '%';
  if (share < 0.1) return (share * 100).toFixed(1) + '%';
  return Math.round(share * 100) + '%';
}

export function formatCount(n: number): string {
  return n.toLocaleString('en-US');
}
