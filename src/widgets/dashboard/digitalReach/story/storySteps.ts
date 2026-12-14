import React from 'react';

import { DigitalSupportFactor } from '@entities/tech/digitalSupport/DigitalSupportTypes';

import { CoverageMode } from '../columnSpans';
import { CoverageData, CoverageRow } from '../coverageData';
import { UnsupportedSummary } from '../unsupportedSummary';

import { getLanguageSteps } from './languageSteps';
import { getPeopleSteps } from './peopleSteps';

export type StoryStep = {
  id: string;
  chapter: string;
  mode: CoverageMode;
  highlight?: DigitalSupportFactor;
  title: string;
  body: React.ReactNode;
};

export type StoryContext = {
  data: CoverageData;
  lead: CoverageRow;
  unsupported: UnsupportedSummary;
};

export function getLeadRow(data: CoverageData): CoverageRow {
  return (
    data.rows.find((r) => r.factor === DigitalSupportFactor.GTranslate) ??
    data.rows.reduce((a, b) => (b.speakerCount > a.speakerCount ? b : a))
  );
}

export function buildSteps(context: StoryContext): StoryStep[] {
  return [...getLanguageSteps(context), ...getPeopleSteps(context)];
}
