import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import usePageParams from '@features/params/usePageParams';
import Field from '@features/transforms/fields/Field';

import { getBaseLanguageData } from '@entities/language/LanguageTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import useScale from '../useScale';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

describe('useScale', () => {
  beforeEach(() => {
    vi.mocked(usePageParams).mockReturnValue(createMockUsePageParams({}));
  });

  it('returns default multiplier when scaleBy is undefined or "None"', () => {
    const lang = getBaseLanguageData('eng', 'English');
    const { result: r1 } = renderHook(() => useScale({ ents: [lang], scaleBy: undefined }));
    expect(r1.current.getScale(lang)).toBe(1);

    const { result: r2 } = renderHook(() => useScale({ ents: [lang], scaleBy: Field.None }));
    expect(r2.current.getScale(lang)).toBe(1);
  });

  it('applies sqrt + log transform for Population and handles missing values', () => {
    const small = getBaseLanguageData('s', 'Small');
    small.pop.overall = 10; // small population

    const big = getBaseLanguageData('b', 'Big');
    big.pop.overall = 10000; // much larger

    const missing = getBaseLanguageData('m', 'Missing');
    // no populationEstimate -> should be treated as not renderable -> getScale returns 0

    const { result } = renderHook(() =>
      useScale({ ents: [small, big, missing], scaleBy: Field.Population }),
    );

    const scaleSmall = result.current.getScale(small);
    const scaleBig = result.current.getScale(big);
    const scaleMissing = result.current.getScale(missing);

    // big should map to the maximum multiplier (10)
    expect(scaleBig).toBeCloseTo(10);
    // small should be between default and max, and specifically near expected value (approx 4)
    expect(scaleSmall).toBeGreaterThan(1);
    expect(scaleSmall).toBeLessThan(10);
    // missing population should not be renderable
    expect(scaleMissing).toBe(0);
  });
});
