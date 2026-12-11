import { describe, expect, it } from 'vitest';

import { formatShare, formatSpeakers } from '../coverageFormat';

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

describe('formatSpeakers', () => {
  it('uses B, M and k', () => {
    expect(formatSpeakers(1_243_492_288)).toBe('1.24B');
    expect(formatSpeakers(40_500_000)).toBe('41M');
    expect(formatSpeakers(7_500)).toBe('8k');
    expect(formatSpeakers(420)).toBe('420');
  });

  it('moves up a unit instead of showing 1000', () => {
    expect(formatSpeakers(999_600)).toBe('1M');
    expect(formatSpeakers(999_500_000)).toBe('1.00B');
    expect(formatSpeakers(999.7)).toBe('1k');
  });
});
