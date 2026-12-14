import React, { useMemo, useRef, useState } from 'react';

import { cn } from '@shared/lib/utils';

import { CoverageMode } from '../columnSpans';

import ChartPanel from './ChartPanel';
import { buildSteps, StoryContext } from './storySteps';
import { useActiveStep, useStickyTop } from './useActiveStep';

type Props = StoryContext & { filtersPopover: React.ReactNode };

const ScrollStory: React.FC<Props> = ({ data, lead, unsupported, filtersPopover }) => {
  const steps = useMemo(() => buildSteps({ data, lead, unsupported }), [data, lead, unsupported]);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);
  const chartRef = useRef<HTMLDivElement>(null);
  const stickyTop = useStickyTop(chartRef);
  const active = useActiveStep(itemRefs, textRefs, [steps, stickyTop]);

  // Set by the mode switch; cleared when the step changes.
  const [manualMode, setManualMode] = useState<CoverageMode | null>(null);
  const [modeStep, setModeStep] = useState(active);
  if (modeStep !== active) {
    setModeStep(active);
    setManualMode(null);
  }

  const step = steps[Math.max(0, Math.min(active, steps.length - 1))];
  const mode = manualMode ?? step.mode;

  return (
    <section
      aria-label="The coverage chart, step by step"
      className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_200px] lg:gap-x-8"
    >
      <div className="contents lg:block">
        <ChartPanel
          ref={chartRef}
          data={data}
          mode={mode}
          setMode={setManualMode}
          highlight={step.highlight}
          filtersPopover={filtersPopover}
        />
      </div>
      <ol className="flex flex-col">
        {steps.map((s, i) => (
          <li
            key={s.id}
            ref={(el) => void (itemRefs.current[i] = el)}
            className="min-h-[75vh] pb-16"
          >
            <div
              ref={(el) => void (textRefs.current[i] = el)}
              style={{ top: stickyTop }}
              aria-current={i === active ? 'step' : undefined}
              className={cn(
                'sticky flex flex-col gap-3 border-l-2 pl-5 transition-[opacity,border-color] duration-500 motion-reduce:transition-none lg:gap-2 lg:pl-4',
                i === active ? 'border-foreground opacity-100' : 'border-transparent opacity-60',
              )}
            >
              <div className="text-xs tracking-wide text-muted-foreground uppercase tabular-nums">
                {String(i + 1).padStart(2, '0')} · {s.chapter}
              </div>
              <h2 className="text-xl/snug font-semibold lg:text-base/snug">{s.title}</h2>
              <p className="text-sm/relaxed text-muted-foreground [&_strong]:font-semibold">
                {s.body}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default ScrollStory;
