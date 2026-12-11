import { describe, expect, it } from 'vitest';

import { KeyboardPlatform } from '@entities/keyboard/KeyboardTypes';
import { LanguageScope } from '@entities/language/LanguageTypes';
import { LanguageModality } from '@entities/language/writing/LanguageModality';
import {
  getKeyboard,
  getTechSupport,
  getTestLanguage,
} from '@entities/tech/digitalSupport/__tests__/DigitalSupportTestLanguages';
import { DigitalSupportFactor } from '@entities/tech/digitalSupport/DigitalSupportTypes';

import {
  computeCoverageData,
  COVERAGE_ROW_FACTORS,
  CoverageMode,
  getColumnAt,
  getColumnSpans,
  getCoverageLanguages,
  getCoverageRowLabel,
  getUnsupportedSummary,
} from '../coverageData';

function lang(ID: string, overall: number, overrides = {}) {
  return getTestLanguage({
    ID,
    nameDisplay: ID,
    pop: { overall, speaking: {}, writing: {} },
    ...overrides,
  });
}

const big = lang('big', 900, { techSupport: [getTechSupport('GTranslate')] });
const mid = lang('mid', 90, { keyboards: [getKeyboard(KeyboardPlatform.Keyman)] });
const small = lang('small', 10);

describe('computeCoverageData', () => {
  const data = computeCoverageData([small, big, mid]);

  it('orders languages largest first and totals speakers', () => {
    expect(data.languages.map((l) => l.lang.ID)).toEqual(['big', 'mid', 'small']);
    expect(data.totalSpeakers).toBe(1000);
  });

  it('records which columns each factor supports', () => {
    const translate = data.rows.find((r) => r.factor === DigitalSupportFactor.GTranslate)!;
    expect(translate.supported).toEqual([0]);
    expect(translate.languageCount).toBe(1);
    expect(translate.speakerCount).toBe(900);

    const keyman = data.rows.find((r) => r.factor === DigitalSupportFactor.Keyman)!;
    expect(keyman.supported).toEqual([1]);
    expect(keyman.speakerCount).toBe(90);
  });

  it('leaves out continuous factors', () => {
    const factors = COVERAGE_ROW_FACTORS.map((r) => r.factor);
    expect(factors).not.toContain(DigitalSupportFactor.UnicodeEncoding);
    expect(factors).not.toContain(DigitalSupportFactor.BooksPublishedAnnually);
    expect(factors).toContain(DigitalSupportFactor.ClaudeSonnet);
  });
});

describe('getColumnSpans', () => {
  const data = computeCoverageData([big, mid, small]);

  it('gives every language the same width', () => {
    const { x, w } = getColumnSpans(data, CoverageMode.Languages);
    expect(Array.from(w)).toEqual([1 / 3, 1 / 3, 1 / 3]);
    expect(x[2]).toBeCloseTo(2 / 3);
  });

  it('sizes languages by their share of speakers', () => {
    const { x, w } = getColumnSpans(data, CoverageMode.Speakers);
    expect(Array.from(w)).toEqual([0.9, 0.09, 0.01]);
    expect(Array.from(x)).toEqual([0, 0.9, 0.99]);
  });
});

describe('getColumnAt', () => {
  const spans = { x: Float64Array.from([0, 0.9, 0.99]) };

  it('finds the column containing a position', () => {
    expect(getColumnAt(spans, 0)).toBe(0);
    expect(getColumnAt(spans, 0.5)).toBe(0);
    expect(getColumnAt(spans, 0.95)).toBe(1);
    expect(getColumnAt(spans, 1)).toBe(2);
  });

  it('returns -1 outside the plot', () => {
    expect(getColumnAt(spans, -0.1)).toBe(-1);
    expect(getColumnAt(spans, 1.1)).toBe(-1);
  });
});

describe('getCoverageRowLabel', () => {
  it('drops the long-form suffix', () => {
    expect(getCoverageRowLabel(DigitalSupportFactor.Gboard)).toBe('Gboard');
    expect(getCoverageRowLabel(DigitalSupportFactor.GTranslate)).toBe('Google Translate');
  });
});

describe('getUnsupportedSummary', () => {
  it('counts languages no technology supports, largest first', () => {
    const tiny = lang('tiny', 1);
    const summary = getUnsupportedSummary(computeCoverageData([big, mid, small, tiny]), 1);
    expect(summary.languageCount).toBe(2);
    expect(summary.speakerCount).toBe(11);
    expect(summary.largest.map((l) => l.lang.ID)).toEqual(['small']);
  });
});

describe('getCoverageLanguages', () => {
  const translate = DigitalSupportFactor.GTranslate;

  it('leaves out sign languages', () => {
    const sign = lang('sgn', 50, { modality: LanguageModality.Sign });
    expect(getCoverageLanguages([big, sign]).langs.map((l) => l.ID)).toEqual(['big']);
  });

  it('drops a macrolanguage and passes its support to its standard variety', () => {
    const standard = lang('std', 300);
    const other = lang('oth', 400);
    const macro = lang('mac', 700, {
      scope: LanguageScope.Macrolanguage,
      childLanguages: [standard, other],
      standardLanguage: { type: standard.type, ID: 'std', name: 'std' },
      techSupport: [getTechSupport('GTranslate')],
    });
    const data = computeCoverageData([macro, standard, other]);
    expect(data.languages.map((l) => l.lang.ID)).toEqual(['oth', 'std']);
    expect(data.totalSpeakers).toBe(700);
    const row = data.rows.find((r) => r.factor === translate)!;
    expect(row.supported).toEqual([1]);
    expect(row.speakerCount).toBe(300);
  });

  it('passes support to the largest member when there is no standard variety', () => {
    const a = lang('a', 10);
    const b = lang('b', 20);
    const macro = lang('mac', 30, {
      scope: LanguageScope.Macrolanguage,
      childLanguages: [a, b],
      techSupport: [getTechSupport('GTranslate')],
    });
    const { langs, inherited } = getCoverageLanguages([macro, a, b]);
    expect(langs.map((l) => l.ID)).toEqual(['a', 'b']);
    expect(inherited.get('b')).toEqual([macro]);
  });

  it('keeps a macrolanguage whose members are not in the list', () => {
    const macro = lang('mac', 30, {
      scope: LanguageScope.Macrolanguage,
      childLanguages: [lang('absent', 30)],
    });
    expect(getCoverageLanguages([macro]).langs.map((l) => l.ID)).toEqual(['mac']);
  });

  it('follows a chain of nested macrolanguages to a language that stays', () => {
    const leaf = lang('leaf', 10);
    const inner = lang('inner', 10, {
      scope: LanguageScope.Macrolanguage,
      childLanguages: [leaf],
    });
    const outer = lang('outer', 10, {
      scope: LanguageScope.Macrolanguage,
      childLanguages: [inner],
      techSupport: [getTechSupport('GTranslate')],
    });
    const { langs, inherited } = getCoverageLanguages([outer, inner, leaf]);
    expect(langs.map((l) => l.ID)).toEqual(['leaf']);
    expect(
      inherited
        .get('leaf')
        ?.map((l) => l.ID)
        .sort(),
    ).toEqual(['inner', 'outer']);
  });
});
