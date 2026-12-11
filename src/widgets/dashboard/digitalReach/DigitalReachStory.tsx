import { ArrowRightIcon } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';

import { LangNavPageName } from '@app/PageRoutes';

import LoadingStageDisplay from '@features/data/context/LoadingStageDisplay';
import InternalLink from '@features/params/InternalLink';
import usePageParams from '@features/params/usePageParams';
import useFilteredEntities from '@features/transforms/filtering/useFilteredEntities';

import { LanguageData } from '@entities/language/LanguageTypes';
import {
  AllDigitalSupportTiers,
  DigitalSupportFactor,
  DigitalSupportTier,
} from '@entities/tech/digitalSupport/DigitalSupportTypes';

import { useMediaQuery } from '@shared/hooks/useMediaQuery';
import { cn } from '@shared/lib/utils';

import { getDigitalSupportTierLabel } from '@strings/DigitalSupportStrings';

import {
  computeCoverageData,
  CoverageData,
  CoverageMode,
  CoverageRow,
  getUnsupportedSummary,
  UnsupportedSummary,
} from './coverageData';
import { formatCount, formatShare, formatSpeakers } from './coverageFormat';
import CoverageStripChart from './CoverageStripChart';

const EntityDetailsDrawer = React.lazy(() => import('@widgets/details/ui/EntityDetailsDrawer'));

const TIER_TEXT_CLASS: Record<DigitalSupportTier, string> = {
  [DigitalSupportTier.Communication]: 'text-blue',
  [DigitalSupportTier.Content]: 'text-orange',
  [DigitalSupportTier.Interfaces]: 'text-green',
};
const TIER_DOT_CLASS: Record<DigitalSupportTier, string> = {
  [DigitalSupportTier.Communication]: 'bg-blue',
  [DigitalSupportTier.Content]: 'bg-orange',
  [DigitalSupportTier.Interfaces]: 'bg-green',
};

type StoryStep = {
  id: string;
  chapter: string;
  mode: CoverageMode;
  highlight?: DigitalSupportFactor;
  title: string;
  body: React.ReactNode;
};

/** Scroll story over the coverage chart, then the languages with no support. */
const DigitalReachStory: React.FC = () => {
  const { filteredEntities, isPending } = useFilteredEntities<LanguageData>({
    useSubstring: false,
  });
  const data = useMemo(() => computeCoverageData(filteredEntities), [filteredEntities]);
  const unsupported = useMemo(() => getUnsupportedSummary(data), [data]);

  if (data.languages.length === 0) {
    if (isPending || filteredEntities.length === 0) return <LoadingStageDisplay />;
    // URL filters matched nothing.
    return (
      <p className="py-12 text-base text-muted-foreground">
        No languages match the current filters. Clear them on the Explore page to see this chart.
      </p>
    );
  }

  // Google Translate, or the widest-reaching tool if it's missing.
  const lead =
    data.rows.find((r) => r.factor === DigitalSupportFactor.GTranslate) ??
    data.rows.reduce((a, b) => (b.speakerCount > a.speakerCount ? b : a));

  return (
    <article className="flex flex-col gap-20 pb-20">
      <h1 className="sr-only">Coverage vs reach</h1>
      <ScrollStory data={data} lead={lead} unsupported={unsupported} />
      <LeftOut data={data} unsupported={unsupported} />
      <StoryClosing />
      <EntityDetailsDrawer />
    </article>
  );
};

function buildSteps(
  data: CoverageData,
  lead: CoverageRow,
  unsupported: UnsupportedSummary,
): StoryStep[] {
  const n = data.languages.length;
  const widest = data.rows.reduce((a, b) => (b.languageCount > a.languageCount ? b : a));
  const leadClass = TIER_TEXT_CLASS[lead.tier];
  const leadReach = lead.speakerCount / (data.totalSpeakers || 1);
  const steps: StoryStep[] = [
    {
      id: 'count-languages',
      chapter: 'Count languages',
      mode: CoverageMode.Languages,
      title: 'Every column is one language.',
      body: (
        <>
          All {formatCount(n)} languages, from the most spoken on the left to the least on the
          right, each given the same width. A mark means the technology in that row supports the
          language.
        </>
      ),
    },
    {
      id: 'lead-coverage',
      chapter: 'Count languages',
      mode: CoverageMode.Languages,
      highlight: lead.factor,
      title: `${lead.label} sticks to the big languages.`,
      body: (
        <>
          It supports <strong className={leadClass}>{formatCount(lead.languageCount)}</strong>{' '}
          languages, and most of its marks are on the left, where the most spoken languages are.
          That is <strong className={leadClass}>{formatShare(lead.languageCount / n)}</strong> of
          all languages.
        </>
      ),
    },
  ];
  if (widest.factor !== lead.factor) {
    steps.push({
      id: 'widest-coverage',
      chapter: 'Count languages',
      mode: CoverageMode.Languages,
      highlight: widest.factor,
      title: `${widest.label} covers the most languages.`,
      body: (
        <>
          It supports{' '}
          <strong className={TIER_TEXT_CLASS[widest.tier]}>
            {formatCount(widest.languageCount)}
          </strong>{' '}
          languages ({formatShare(widest.languageCount / n)}), including many small ones on the
          right.
          {widest.factor === DigitalSupportFactor.Keyman &&
            ' A lot of these keyboards were made by people who speak the language.'}
        </>
      ),
    });
  }
  steps.push(
    {
      id: 'count-people',
      chapter: 'Count people',
      mode: CoverageMode.Speakers,
      title: 'Now count people.',
      body: (
        <>
          Each language is now as wide as its number of speakers. A few big languages take up most
          of every row. Thousands of small ones get squeezed into thin lines on the right.
        </>
      ),
    },
    {
      id: 'lead-reach',
      chapter: 'Count people',
      mode: CoverageMode.Speakers,
      highlight: lead.factor,
      title: `${lead.label} again.`,
      body: (
        <>
          Its {formatCount(lead.languageCount)} languages now fill{' '}
          <strong className={leadClass}>{formatShare(leadReach)}</strong> of the row.
          {leadReach >= 0.8 && ' Counted by people, it looks close to complete.'}
        </>
      ),
    },
    {
      id: 'the-gap',
      chapter: 'The gap',
      mode: CoverageMode.Speakers,
      title: 'The languages with nothing.',
      body: (
        <>
          <strong>{formatCount(unsupported.languageCount)}</strong> languages (
          {formatShare(unsupported.languageCount / n)}) have none of these {data.rows.length}{' '}
          technologies. Together they have only{' '}
          <strong>{formatShare(unsupported.speakerCount / (data.totalSpeakers || 1))}</strong> of
          all speakers. That is why they barely show up when you count people, and take up so much
          room when you count languages.
        </>
      ),
    },
  );
  return steps;
}

const ScrollStory: React.FC<{
  data: CoverageData;
  lead: CoverageRow;
  unsupported: UnsupportedSummary;
}> = ({ data, lead, unsupported }) => {
  const steps = useMemo(() => buildSteps(data, lead, unsupported), [data, lead, unsupported]);
  // -1 until the first step reaches the top.
  const [active, setActive] = useState(-1);
  // Set by the toggle; cleared when the step changes.
  const [manualMode, setManualMode] = useState<CoverageMode | null>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);
  const chartRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(-1);
  const isWide = useMediaQuery('(min-width: 1024px)');
  const [chartHeight, setChartHeight] = useState(0);

  // On phones step text sticks below the pinned chart.
  useEffect(() => {
    const el = chartRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setChartHeight(entry.target.getBoundingClientRect().height),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const stickyTop = isWide ? 24 : chartHeight + 8;

  // A step is active once its sticky text has reached the top.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let next = -1;
      itemRefs.current.forEach((item, i) => {
        const text = textRefs.current[i];
        if (!item || !text) return;
        const stuck = text.getBoundingClientRect().top - item.getBoundingClientRect().top > 0.5;
        if (stuck) next = i;
      });
      if (next === activeRef.current) return;
      activeRef.current = next;
      setActive(next);
      setManualMode(null);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // The app scrolls in its own container, so use the capture phase.
    window.addEventListener('scroll', schedule, { capture: true, passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      window.removeEventListener('scroll', schedule, { capture: true });
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [steps, stickyTop]);

  const step = steps[Math.max(0, Math.min(active, steps.length - 1))];
  const mode = manualMode ?? step.mode;

  return (
    <section
      aria-label="The coverage chart, step by step"
      className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_200px] lg:gap-x-8"
    >
      <div className="contents lg:block">
        <div
          ref={chartRef}
          className="sticky top-0 z-10 flex flex-col gap-3 bg-background/95 py-4 backdrop-blur-sm"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="text-xs tracking-wide text-muted-foreground uppercase">
              {mode === CoverageMode.Languages
                ? `${formatCount(data.languages.length)} languages, equal width`
                : 'Width is share of speakers'}
            </div>
            <ModeSwitch mode={mode} setMode={setManualMode} />
          </div>
          <CoverageStripChart data={data} mode={mode} highlightFactor={step.highlight} />
          <div className="hidden flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground sm:flex">
            {AllDigitalSupportTiers.map((tier) => (
              <span key={tier} className="flex items-center gap-1.5">
                <i className={cn('inline-block size-2 rounded-full', TIER_DOT_CLASS[tier])} />
                {getDigitalSupportTierLabel(tier)}
              </span>
            ))}
          </div>
        </div>
      </div>
      <ol className="flex flex-col">
        {steps.map((s, i) => (
          <li
            key={s.id}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className="min-h-[75vh] pb-16"
          >
            <div
              ref={(el) => {
                textRefs.current[i] = el;
              }}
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

const ModeSwitch: React.FC<{
  mode: CoverageMode;
  setMode: (mode: CoverageMode) => void;
}> = ({ mode, setMode }) => (
  <div role="group" aria-label="Column width" className="flex gap-4 text-xs">
    {[
      [CoverageMode.Languages, 'Count languages'],
      [CoverageMode.Speakers, 'Count people'],
    ].map(([value, label]) => (
      <button
        key={value}
        type="button"
        data-slot="story-button"
        aria-pressed={mode === value}
        onClick={() => setMode(value as CoverageMode)}
        className={cn(
          'cursor-pointer border-b pb-0.5 transition-colors',
          mode === value
            ? 'border-foreground text-foreground'
            : 'border-transparent text-muted-foreground hover:text-foreground',
        )}
      >
        {label}
      </button>
    ))}
  </div>
);

const LeftOut: React.FC<{ data: CoverageData; unsupported: UnsupportedSummary }> = ({
  data,
  unsupported,
}) => {
  const { updatePageParams } = usePageParams();
  if (unsupported.largest.length === 0) return null;

  return (
    <section aria-labelledby="left-out-heading" className="flex flex-col gap-8 border-t pt-12">
      <div className="flex max-w-[60ch] flex-col gap-3">
        <div className="text-xs tracking-wide text-muted-foreground uppercase">Who is left out</div>
        <h2 id="left-out-heading" className="text-3xl/tight font-semibold">
          {formatCount(unsupported.languageCount)} languages have none of these tools.
        </h2>
        <p className="text-base/relaxed text-muted-foreground">
          No keyboard, translation tool, operating system, documentation or AI model on this list
          supports them. Some of them are not that small. The largest,{' '}
          <strong className="text-foreground">{unsupported.largest[0].lang.nameDisplay}</strong>,
          has {formatSpeakers(unsupported.largest[0].pop)} speakers.
        </p>
      </div>
      <ol className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
        {unsupported.largest.map(({ lang, pop }, i) => (
          <li key={lang.ID} className="border-t py-4">
            <button
              type="button"
              data-slot="story-button"
              onClick={() => updatePageParams({ entID: lang.ID })}
              className="group flex w-full cursor-pointer flex-col items-start gap-1 text-left"
            >
              <span className="text-xs text-muted-foreground tabular-nums">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="text-lg/snug font-semibold group-hover:underline">
                {lang.nameDisplay}
              </span>
              <span className="text-sm text-muted-foreground">
                {lang.codeDisplay} ·{' '}
                {pop > 0 ? `${formatSpeakers(pop)} speakers` : 'Speakers unknown'}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className="text-xs text-muted-foreground">
        Based on {formatCount(data.languages.length)} languages and {data.rows.length} technologies
        with yes/no availability data. Sign languages are left out, since these tools work with
        written text. Macrolanguages such as Arabic are counted once, through their standard or
        largest variety. Speaker counts add first- and second-language speakers, so one person can
        be counted for more than one language.
      </p>
    </section>
  );
};

const StoryClosing: React.FC = () => (
  <section className="flex flex-col gap-3 border-t pt-12">
    <h2 className="text-2xl/tight font-semibold">Look up a single language.</h2>
    <p className="max-w-[60ch] text-base/relaxed text-muted-foreground">
      The Digital Support scorecard lists each of these tools for each language. You can filter it
      down to the languages you care about.
    </p>
    <InternalLink
      page={LangNavPageName.Digital}
      className="flex items-center gap-1.5 self-start text-sm font-medium"
    >
      Open the scorecard
      <ArrowRightIcon className="size-4" />
    </InternalLink>
  </section>
);

export default DigitalReachStory;
