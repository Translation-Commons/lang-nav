import { describe, expect, it } from 'vitest';

import getDrawableEntities from '@features/map/maplibre/getDrawableEntities';

import { EntityType } from '@entities/types/EntityTypes';

import { makeLanguage, makeLocale, makeTerritory } from './mapTestEntities';

const france = makeTerritory('FR');
const germany = makeTerritory('DE');
const english = makeLanguage('eng');
const french = makeLanguage('fra');
const frenchInFrance = makeLocale('fra_FR', france);
const germanInGermany = makeLocale('deu_DE', germany);
const englishInFrance = makeLocale('eng_FR', france);

describe('getDrawableEntities', () => {
  it('keeps only languages in the language view, in order', () => {
    const entities = [french, frenchInFrance, english, france];
    expect(getDrawableEntities(entities, EntityType.Language)).toEqual([french, english]);
  });

  it('keeps one locale per territory in the locale view, in order', () => {
    const entities = [germanInGermany, frenchInFrance, englishInFrance, makeLocale('fra'), france];
    expect(getDrawableEntities(entities, EntityType.Locale)).toEqual([
      germanInGermany,
      frenchInFrance,
    ]);
  });

  it('keeps territories in the territory view, in order and without repeats', () => {
    const entities = [germany, english, france, germany];
    expect(getDrawableEntities(entities, EntityType.Territory)).toEqual([germany, france]);
  });

  it('keeps locales passed to the territory view, since they are drawn on their territory', () => {
    expect(getDrawableEntities([frenchInFrance], EntityType.Territory)).toEqual([frenchInFrance]);
  });
});
