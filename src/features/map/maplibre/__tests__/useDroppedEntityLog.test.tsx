import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, Mock, vi } from 'vitest';

import DrawableData from '@features/map/DrawableData';
import useDroppedEntityLog from '@features/map/maplibre/debug/useDroppedEntityLog';
import usePageParams from '@features/params/usePageParams';

import { EntityType } from '@entities/types/EntityTypes';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

import { makeLocale, makeTerritory } from './mapTestEntities';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

const placed = { latitude: 10, longitude: 20 };
const localesWithNoTerritory = ['a', 'b', 'c', 'd', 'e', 'f'].map((code) => makeLocale(code));

function renderLog(drawableEntities: DrawableData[], shapeIds?: Set<string>) {
  return renderHook(
    (props) =>
      useDroppedEntityLog('main', {
        entities: props.drawableEntities,
        drawableEntities: props.drawableEntities,
        shapeIds: props.shapeIds,
      }),
    { initialProps: { drawableEntities, shapeIds } },
  );
}

describe('useDroppedEntityLog', () => {
  let debug: Mock;

  beforeEach(() => {
    debug = vi.spyOn(console, 'debug').mockImplementation(() => {}) as unknown as Mock;
    (usePageParams as Mock).mockReturnValue(
      createMockUsePageParams({ entType: EntityType.Locale }),
    );
  });

  afterEach(() => debug.mockRestore());

  it('logs a count and the first few IDs, not a line per entity', () => {
    renderLog(localesWithNoTerritory);
    expect(debug).toHaveBeenCalledTimes(1);
    expect(debug).toHaveBeenCalledWith(
      '[map]',
      'main',
      'locale with no territory (6):',
      'a, b, c, d, e, …',
    );
  });

  it('shows every ID when there are only a few', () => {
    renderLog(localesWithNoTerritory.slice(0, 5));
    expect(debug).toHaveBeenCalledWith(
      '[map]',
      'main',
      'locale with no territory (5):',
      'a, b, c, d, e',
    );
  });

  it('logs nothing when nothing is left off', () => {
    renderLog([makeLocale('fra_FR', makeTerritory('FR', placed))]);
    expect(debug).not.toHaveBeenCalled();
  });

  it("doesn't log the same data twice", () => {
    const { rerender } = renderLog(localesWithNoTerritory);
    rerender({ drawableEntities: [...localesWithNoTerritory], shapeIds: undefined });
    expect(debug).toHaveBeenCalledTimes(1);
  });

  it('logs again when what is left off changes', () => {
    const { rerender } = renderLog(localesWithNoTerritory);
    rerender({ drawableEntities: localesWithNoTerritory.slice(0, 2), shapeIds: undefined });
    expect(debug).toHaveBeenLastCalledWith(
      '[map]',
      'main',
      'locale with no territory (2):',
      'a, b',
    );
  });

  it('logs again when different entities are left off, even as many', () => {
    const { rerender } = renderLog(localesWithNoTerritory.slice(0, 2));
    rerender({ drawableEntities: localesWithNoTerritory.slice(2, 4), shapeIds: undefined });
    expect(debug).toHaveBeenLastCalledWith(
      '[map]',
      'main',
      'locale with no territory (2):',
      'c, d',
    );
  });

  // Re-sorting the results reorders the same entities, which isn't new information.
  it("doesn't log again when only the order changes", () => {
    const { rerender } = renderLog(localesWithNoTerritory);
    rerender({ drawableEntities: [...localesWithNoTerritory].reverse(), shapeIds: undefined });
    expect(debug).toHaveBeenCalledTimes(1);
  });

  it('logs a reason again when it comes back after clearing', () => {
    const { rerender } = renderLog(localesWithNoTerritory);
    rerender({
      drawableEntities: [makeLocale('fra_FR', makeTerritory('FR', placed))],
      shapeIds: undefined,
    });
    rerender({ drawableEntities: localesWithNoTerritory, shapeIds: undefined });
    expect(debug).toHaveBeenCalledTimes(2);
  });

  it('adds the shape line once the shapes load, without repeating the others', () => {
    const locales = [makeLocale('fra_XX'), makeLocale('eng_GI', makeTerritory('GI', placed))];
    const { rerender } = renderLog(locales);
    rerender({ drawableEntities: locales, shapeIds: new Set<string>() });
    expect(debug.mock.calls.map((call) => call[2])).toEqual([
      'locale with no territory (1):',
      'territory with no country shape (1):',
    ]);
  });

  it('includes locales with no territory', () => {
    (usePageParams as Mock).mockReturnValue(
      createMockUsePageParams({ entType: EntityType.Locale }),
    );
    renderHook(() =>
      useDroppedEntityLog('details', { entities: [makeLocale('fra_XX')], drawableEntities: [] }),
    );
    expect(debug).toHaveBeenCalledWith(
      '[map]',
      'details',
      'locale with no territory (1):',
      'fra_XX',
    );
  });
});
