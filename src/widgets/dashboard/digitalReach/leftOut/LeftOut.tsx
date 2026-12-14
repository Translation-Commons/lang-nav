import React, { useEffect, useMemo, useRef, useState } from 'react';

import CountOfPeople from '@shared/ui/CountOfPeople';

import { CoverageData } from '../coverageData';
import { formatCount } from '../coverageFormat';
import { LEFT_OUT_SECTION_ID } from '../sections';
import { getUnsupportedSummary, SupportThreshold, ToolGroup } from '../unsupportedSummary';

import InlineChoice from './InlineChoice';
import LeftOutFootnote from './LeftOutFootnote';
import LeftOutList from './LeftOutList';
import {
  describeLeftOut,
  getMaxTools,
  getToolGroupNoun,
  THRESHOLD_OPTIONS,
  TOOL_GROUP_OPTIONS,
} from './leftOutOptions';

const LeftOut: React.FC<{ data: CoverageData }> = ({ data }) => {
  const [threshold, setThreshold] = useState<SupportThreshold>(0);
  const [group, setGroup] = useState(ToolGroup.All);
  const summary = useMemo(
    () => getUnsupportedSummary(data, { group, threshold }),
    [data, group, threshold],
  );
  const { toolTotal, largest } = summary;
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.location.hash === `#${LEFT_OUT_SECTION_ID}`) sectionRef.current?.scrollIntoView();
  }, []);

  return (
    <section
      ref={sectionRef}
      id={LEFT_OUT_SECTION_ID}
      aria-labelledby="left-out-heading"
      className="flex scroll-mt-8 flex-col gap-8 border-t pt-12"
    >
      <div className="flex max-w-3xl flex-col gap-3">
        <div className="text-xs tracking-wide text-muted-foreground uppercase">Who is left out</div>
        <h2 id="left-out-heading" className="text-3xl/tight font-semibold">
          <span className="tabular-nums">{formatCount(summary.languageCount)}</span> languages are
          supported by{' '}
          <InlineChoice
            label="How much support"
            value={threshold}
            options={THRESHOLD_OPTIONS}
            onChange={setThreshold}
          />{' '}
          of the tracked{' '}
          <InlineChoice
            label="Which tools"
            value={group}
            options={TOOL_GROUP_OPTIONS}
            onChange={setGroup}
            display={getToolGroupNoun(group)}
          />
        </h2>
        <p className="max-w-[60ch] text-base/relaxed text-muted-foreground">
          {describeLeftOut(threshold, group, toolTotal)}
          {largest.length > 0 && (
            <>
              {' '}
              The largest,{' '}
              <strong className="text-foreground">{largest[0].lang.nameDisplay}</strong>, has{' '}
              <CountOfPeople count={largest[0].pop} compact /> speakers.
            </>
          )}
        </p>
      </div>
      <LeftOutList
        languages={largest}
        toolTotal={toolTotal}
        showToolCount={getMaxTools(threshold, toolTotal) > 0}
      />
      <LeftOutFootnote data={data} />
    </section>
  );
};

export default LeftOut;
