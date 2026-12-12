import { describe, expect, it } from 'vitest';

import getDroppedEntities from '@features/map/maplibre/debug/getDroppedEntities';

import { TerritoryScope } from '@entities/territory/TerritoryTypes';
import { EntityType } from '@entities/types/EntityTypes';

import { makeLanguage, makeLocale, makeTerritory } from './mapTestEntities';

const placed = { latitude: 10, longitude: 20 };

describe('getDroppedEntities', () => {
  it('finds nothing when everything can be drawn', () => {
    const french = makeLanguage('fra', placed);
    expect(
      getDroppedEntities({
        entities: [french],
        drawableEntities: [french],
        entType: EntityType.Language,
      }),
    ).toEqual([]);
  });

  // The list under the map already names these, so the log would only repeat it.
  it('leaves out entities with no coordinates, or 0,0', () => {
    const unplaced = makeLanguage('xxx');
    const atZero = makeLanguage('zzz', { latitude: 0, longitude: 0 });
    const drawableEntities = [makeLanguage('fra', placed), unplaced, atZero];
    expect(
      getDroppedEntities({
        entities: drawableEntities,
        drawableEntities,
        entType: EntityType.Language,
      }),
    ).toEqual([]);
  });

  it('lists locales that have no territory to be drawn on', () => {
    const france = makeTerritory('FR', placed);
    const frenchInFrance = makeLocale('fra_FR', france);
    expect(
      getDroppedEntities({
        entities: [frenchInFrance, makeLocale('fra_XX')],
        drawableEntities: [frenchInFrance],
        entType: EntityType.Locale,
      }),
    ).toEqual([{ reason: 'locale with no territory', ids: ['fra_XX'] }]);
  });

  it('lists territories with no country shape, once the shapes are known', () => {
    const france = makeTerritory('FR', placed);
    const gibraltar = makeTerritory('GI', placed);
    const africa = makeTerritory('002', { ...placed, scope: TerritoryScope.Continent });
    const drawableEntities = [france, gibraltar, africa];
    const options = { entities: drawableEntities, drawableEntities, entType: EntityType.Territory };

    expect(getDroppedEntities(options)).toEqual([]);
    expect(getDroppedEntities({ ...options, shapeIds: new Set(['FR']) })).toEqual([
      { reason: 'territory with no country shape', ids: ['GI'] },
    ]);
  });

  it("lists a locale's territory once when it has no country shape", () => {
    const gibraltar = makeTerritory('GI', placed);
    const drawableEntities = [makeLocale('eng_GI', gibraltar), makeLocale('spa_GI', gibraltar)];
    expect(
      getDroppedEntities({
        entities: drawableEntities,
        drawableEntities,
        entType: EntityType.Locale,
        shapeIds: new Set(),
      }),
    ).toEqual([{ reason: 'territory with no country shape', ids: ['GI'] }]);
  });

  // A language map draws no country shapes, so nothing there is missing one.
  it("doesn't look for shapes or territories on a language map", () => {
    const gibraltar = makeTerritory('GI', placed);
    expect(
      getDroppedEntities({
        entities: [gibraltar, makeLocale('fra_XX')],
        drawableEntities: [gibraltar],
        entType: EntityType.Language,
        shapeIds: new Set(),
      }),
    ).toEqual([]);
  });
});
