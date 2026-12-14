import React from 'react';

import {
  AllDigitalSupportTiers,
  DigitalSupportFactor,
} from '@entities/tech/digitalSupport/DigitalSupportTypes';

import { cn } from '@shared/lib/utils';

import { getDigitalSupportTierLabel } from '@strings/DigitalSupportStrings';

import CoverageStripChart from '../chart/CoverageStripChart';
import { CoverageMode } from '../columnSpans';
import { CoverageData } from '../coverageData';
import { formatCount } from '../coverageFormat';
import { TIER_DOT_CLASS } from '../tierClasses';

import ModeSwitch from './ModeSwitch';

type Props = {
  data: CoverageData;
  mode: CoverageMode;
  setMode: (mode: CoverageMode) => void;
  highlight?: DigitalSupportFactor;
  filtersPopover: React.ReactNode;
  ref?: React.Ref<HTMLDivElement>;
};

const ChartPanel: React.FC<Props> = ({ data, mode, setMode, highlight, filtersPopover, ref }) => (
  <div
    ref={ref}
    className="sticky top-0 z-10 flex flex-col gap-3 bg-background/95 py-4 backdrop-blur-sm"
  >
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <div className="text-xs tracking-wide text-muted-foreground uppercase">
        {mode === CoverageMode.Languages
          ? `${formatCount(data.languages.length)} languages, equal width`
          : 'Width is share of speakers'}
      </div>
      <ModeSwitch mode={mode} setMode={setMode} />
    </div>
    <CoverageStripChart data={data} mode={mode} highlightFactor={highlight} />
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
      {filtersPopover}
      {AllDigitalSupportTiers.map((tier) => (
        <span key={tier} className="hidden items-center gap-1.5 sm:flex">
          <i className={cn('inline-block size-2 rounded-full', TIER_DOT_CLASS[tier])} />
          {getDigitalSupportTierLabel(tier)}
        </span>
      ))}
    </div>
  </div>
);

export default ChartPanel;
