import { describe, expect, it } from 'vitest';

import { LanguageData, LanguageScope } from '@entities/language/LanguageTypes';
import { LanguageISOStatus, UNESCOEndangerment } from '@entities/language/vitality/VitalityTypes';
import { getTestLanguage } from '@entities/tech/digitalSupport/__tests__/DigitalSupportTestLanguages';
import { TerritoryData, TerritoryScope } from '@entities/territory/TerritoryTypes';
import { EntityType } from '@entities/types/EntityTypes';

import { getFadingLanguages } from '../fallingSilentData';
import { getLossSummary, getMedianSpeakers, getStatusCounts } from '../lossSummary';
import { RiskStatus, TODAY } from '../riskStatus';

function territory(ID: string, scope: TerritoryScope, parent?: TerritoryData): TerritoryData {
  return {
    type: EntityType.Territory,
    ID,
    codeDisplay: ID,
    nameDisplay: ID,
    names: [ID],
    scope,
    pop: { overall: 0 },
    parentUNRegion: parent,
  } as TerritoryData;
}

const oceania = territory('009', TerritoryScope.Continent);
const melanesia = territory('054', TerritoryScope.Subcontinent, oceania);
const png = territory('PG', TerritoryScope.Country, melanesia);

const family = getTestLanguage({ ID: 'fam', nameDisplay: 'Family A' });

function lang(
  ID: string,
  glottolog: UNESCOEndangerment | undefined,
  overall: number,
  overrides: Partial<LanguageData> = {},
): LanguageData {
  return getTestLanguage({
    ID,
    nameDisplay: ID,
    scope: LanguageScope.Language,
    vitality: { iso: LanguageISOStatus.Living, glottolog },
    pop: { overall, speaking: {}, writing: {} },
    latitude: -6,
    longitude: 145,
    ...overrides,
  });
}

const safe = lang('safe', UNESCOEndangerment.Safe, 50_000);
const critA = lang('critA', UNESCOEndangerment.CriticallyEndangered, 4, { parentLanguage: family });
const critB = lang('critB', UNESCOEndangerment.CriticallyEndangered, 12, {
  parentLanguage: family,
});
const isolate = lang('iso', UNESCOEndangerment.SeverelyEndangered, 2);
const extinct = lang('ext', UNESCOEndangerment.Extinct, 0);
const aleut = lang('aleut', UNESCOEndangerment.Vulnerable, 100, { longitude: -175 });
const all = [safe, critA, critB, isolate, extinct, aleut];

describe('getFadingLanguages', () => {
  it('keeps only rated, living, placed individual languages', () => {
    const unrated = lang('unrated', undefined, 10);
    const noCoords = lang('nocoords', UNESCOEndangerment.Safe, 10, { latitude: 0, longitude: 0 });
    const historical = lang('hist', UNESCOEndangerment.Safe, 10, {
      vitality: { iso: LanguageISOStatus.Historical, glottolog: UNESCOEndangerment.Safe },
    });
    const dialect = lang('dial', UNESCOEndangerment.Safe, 10, { scope: LanguageScope.Dialect });
    const ids = getFadingLanguages([...all, unrated, noCoords, historical, dialect]).map(
      (l) => l.lang.ID,
    );
    expect(ids).toEqual(['safe', 'critA', 'critB', 'iso', 'ext', 'aleut']);
  });

  it('names the root family, or none for an isolate', () => {
    const [, a, , i] = getFadingLanguages(all);
    expect(a.family).toBe('Family A');
    expect(i.family).toBeUndefined();
  });

  it('moves places just west of the date line to the east side', () => {
    const placed = getFadingLanguages(all).find((l) => l.lang.ID === 'aleut')!;
    expect(placed.lngLat).toEqual([185, -6]);
  });

  it('finds the UN continent from the main territory', () => {
    const withLocale = lang('png', UNESCOEndangerment.Safe, 10, {
      locales: [{ territory: png, pop: { speaking: {}, writing: {} } } as never],
    });
    expect(getFadingLanguages([withLocale])[0].region).toBe('Oceania');
    expect(getFadingLanguages([safe])[0].region).toBeUndefined();
  });
});

describe('getLossSummary', () => {
  const langs = getFadingLanguages(all);

  it('loses nothing today', () => {
    const s = getLossSummary(langs, TODAY);
    expect(s).toMatchObject({ total: 6, remaining: 6, lost: 0, speakersLost: 0, isolatesGone: 0 });
    expect(s.familiesGone).toEqual([]);
  });

  it('counts critically endangered and already extinct languages as lost', () => {
    const s = getLossSummary(langs, RiskStatus.Critically);
    expect(s.lost).toBe(3);
    expect(s.speakersLost).toBe(16);
    expect(s.speakersTotal).toBe(50_118);
    expect(s.familiesGone).toEqual([{ name: 'Family A', size: 2 }]);
    expect(s.isolatesGone).toBe(1); // the extinct isolate
  });

  it('adds severely endangered languages one step down', () => {
    const s = getLossSummary(langs, RiskStatus.Severely);
    expect(s.lost).toBe(4);
    expect(s.isolatesGone).toBe(2);
  });
});

describe('helpers', () => {
  const langs = getFadingLanguages(all);

  it('counts languages by status', () => {
    expect(getStatusCounts(langs)).toEqual([1, 1, 0, 1, 2, 1]);
  });

  it('takes the median of known speaker counts', () => {
    expect(getMedianSpeakers(langs, RiskStatus.Critically)).toBe(8);
    expect(getMedianSpeakers(langs, RiskStatus.Extinct)).toBeUndefined();
  });
});
