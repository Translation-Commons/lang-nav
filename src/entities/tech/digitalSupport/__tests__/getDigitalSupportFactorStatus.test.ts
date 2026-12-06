import { describe, expect, it } from 'vitest';

import { DigitalSupportStatus } from '@entities/language/digitalsupport/DigitalSupportTypes';
import { CLDRCoverageLevel } from '@entities/types/CLDRTypes';

import { DigitalSupportFactor } from '../DigitalSupportTypes';
import getDigitalSupportFactorScore from '../getDigitalSupportFactorScore';
import { getDigitalSupportFactorStatus } from '../getDigitalSupportFactorStatus';

import {
  getFullySupportedLanguage,
  getTechSupport,
  getTestLanguage,
  getWritingSystem,
} from './DigitalSupportTestLanguages';

const AllFactors = Object.values(DigitalSupportFactor).filter(
  (v): v is DigitalSupportFactor => typeof v === 'number',
);

function getCLDRLanguage(level: CLDRCoverageLevel) {
  return getTestLanguage({
    CLDR: {
      coverage: {
        countOfCLDRLocales: 1,
        targetCoverageLevel: level,
        actualCoverageLevel: level,
        inICU: false,
      },
    },
  });
}

describe('getDigitalSupportFactorStatus', () => {
  it('never reports a gap for a fully supported language', () => {
    const lang = getFullySupportedLanguage();
    AllFactors.forEach((factor) => {
      const { status } = getDigitalSupportFactorStatus(lang, factor);
      expect([DigitalSupportStatus.Supported, undefined]).toContain(status);
    });
  });

  describe('factors scored by availability', () => {
    it('is supported when available', () => {
      const lang = getTestLanguage({ techSupport: [getTechSupport('GTranslate')] });
      expect(getDigitalSupportFactorStatus(lang, DigitalSupportFactor.GTranslate)).toEqual({
        status: DigitalSupportStatus.Supported,
        label: 'Supported',
      });
    });

    it('is not supported when missing from the product', () => {
      expect(
        getDigitalSupportFactorStatus(getTestLanguage(), DigitalSupportFactor.GTranslate),
      ).toEqual({ status: DigitalSupportStatus.NotSupported, label: 'Not supported' });
    });

    it('is partial for a lower support level', () => {
      const lang = getTestLanguage({
        techSupport: [getTechSupport('win11', { level: 1, maxLevel: 2 })],
      });
      expect(getDigitalSupportFactorStatus(lang, DigitalSupportFactor.Win11).status).toBe(
        DigitalSupportStatus.Partial,
      );
    });

    it('is partial when only some apps of a product are supported', () => {
      const lang = getTestLanguage({
        techSupport: [getTechSupport('fbweb'), getTechSupport('fb4a')],
      });
      expect(getDigitalSupportFactorScore(lang, DigitalSupportFactor.Facebook)).toBe(50);
      expect(getDigitalSupportFactorStatus(lang, DigitalSupportFactor.Facebook).status).toBe(
        DigitalSupportStatus.Partial,
      );
    });
  });

  describe('Unicode encoding', () => {
    it('is unknown, not unsupported, when there is no writing system data', () => {
      const lang = getTestLanguage();
      expect(getDigitalSupportFactorScore(lang, DigitalSupportFactor.UnicodeEncoding)).toBeNaN();
      expect(getDigitalSupportFactorStatus(lang, DigitalSupportFactor.UnicodeEncoding)).toEqual({
        status: DigitalSupportStatus.Unknown,
        label: 'No writing system data',
      });
    });

    it('is partial when only some writing systems are encoded', () => {
      const lang = getTestLanguage({
        writingSystems: {
          Latn: getWritingSystem('Latn', 1.1),
          Teng: getWritingSystem('Teng'),
        },
      });
      expect(getDigitalSupportFactorStatus(lang, DigitalSupportFactor.UnicodeEncoding).status).toBe(
        DigitalSupportStatus.Partial,
      );
    });
  });

  describe('books published', () => {
    it('flags missing data as unknown even though it scores 0', () => {
      const lang = getTestLanguage();
      expect(getDigitalSupportFactorScore(lang, DigitalSupportFactor.BooksPublishedAnnually)).toBe(
        0,
      );
      expect(
        getDigitalSupportFactorStatus(lang, DigitalSupportFactor.BooksPublishedAnnually),
      ).toEqual({ status: DigitalSupportStatus.Unknown, label: 'No data' });
    });

    it('describes the measurement without a support status', () => {
      const lang = getTestLanguage({ booksEst: 1234 });
      expect(
        getDigitalSupportFactorStatus(lang, DigitalSupportFactor.BooksPublishedAnnually),
      ).toEqual({ label: `${(1234).toLocaleString()} books a year` });
    });
  });

  describe('Wikipedia', () => {
    it('is not supported without any Wikipedia', () => {
      expect(
        getDigitalSupportFactorStatus(getTestLanguage(), DigitalSupportFactor.Wikipedia),
      ).toEqual({ status: DigitalSupportStatus.NotSupported, label: 'No Wikipedia' });
    });

    it('names the Wikipedia status without judging its size', () => {
      expect(
        getDigitalSupportFactorStatus(getFullySupportedLanguage(), DigitalSupportFactor.Wikipedia),
      ).toEqual({ label: 'Active Wikipedia' });
    });
  });

  describe('CLDR', () => {
    it('is supported only at modern coverage', () => {
      expect(
        getDigitalSupportFactorStatus(
          getCLDRLanguage(CLDRCoverageLevel.Modern),
          DigitalSupportFactor.CLDR,
        ),
      ).toEqual({ status: DigitalSupportStatus.Supported, label: 'Modern coverage' });
    });

    it('is partial below modern coverage', () => {
      expect(
        getDigitalSupportFactorStatus(
          getCLDRLanguage(CLDRCoverageLevel.Basic),
          DigitalSupportFactor.CLDR,
        ),
      ).toEqual({ status: DigitalSupportStatus.Partial, label: 'Basic coverage' });
    });

    it('is unknown when the language is in CLDR at an unknown level', () => {
      expect(
        getDigitalSupportFactorStatus(
          getCLDRLanguage(CLDRCoverageLevel.Unknown),
          DigitalSupportFactor.CLDR,
        ).status,
      ).toBe(DigitalSupportStatus.Unknown);
    });

    it('is not supported when the language is not in CLDR', () => {
      expect(getDigitalSupportFactorStatus(getTestLanguage(), DigitalSupportFactor.CLDR)).toEqual({
        status: DigitalSupportStatus.NotSupported,
        label: 'Not in CLDR',
      });
    });
  });
});
