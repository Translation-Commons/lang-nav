import { describe, expect, it } from 'vitest';

import { formatShare } from '../coverageFormat';

describe('formatShare', () => {
  it('keeps two decimals for small shares and whole numbers for large ones', () => {
    expect(formatShare(0.0033)).toBe('0.33%');
    expect(formatShare(0.046)).toBe('4.6%');
    expect(formatShare(0.29)).toBe('29%');
    expect(formatShare(0)).toBe('0.0%');
    expect(formatShare(1)).toBe('100%');
  });

  it('never rounds a real share to 0% or 100%', () => {
    expect(formatShare(0.00004)).toBe('<0.01%');
    expect(formatShare(0.996)).toBe('>99%');
  });
});
