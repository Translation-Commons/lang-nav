import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, Mock, vi } from 'vitest';

import { PageParams } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';
import Field from '@features/transforms/fields/Field';

import { EntityData } from '@entities/types/EntityTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import { ColorGradient } from '../ColorTypes';
import useColors from '../useColors';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

const ents: EntityData[] = [];

function setupMockParams(overrides: Partial<PageParams> = {}) {
  (usePageParams as Mock).mockReturnValue(createMockUsePageParams(overrides));
}

describe('useColors', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setupMockParams({ colorBy: Field.Population, colorGradient: ColorGradient.SequentialBlue });
  });

  it('returns the same coloring functions when re-rendered with the same inputs', () => {
    const { result, rerender } = renderHook(() => useColors({ ents }));
    const first = result.current;

    rerender();

    expect(result.current).toBe(first);
    expect(result.current.getColor).toBe(first.getColor);
  });

  it('returns new coloring functions when colorBy changes', () => {
    const { result, rerender } = renderHook(() => useColors({ ents }));
    const first = result.current;

    setupMockParams({ colorBy: Field.Latitude, colorGradient: ColorGradient.SequentialBlue });
    rerender();

    expect(result.current).not.toBe(first);
    expect(result.current.colorBy).toBe(Field.Latitude);
  });
});
