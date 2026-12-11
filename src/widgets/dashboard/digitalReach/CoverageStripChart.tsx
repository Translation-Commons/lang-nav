import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import usePageParams from '@features/params/usePageParams';

import {
  DigitalSupportFactor,
  DigitalSupportTier,
} from '@entities/tech/digitalSupport/DigitalSupportTypes';

import {
  CoverageData,
  CoverageMode,
  CoverageRow,
  getColumnAt,
  getColumnSpans,
} from './coverageData';
import { formatCount, formatShare, formatSpeakers } from './coverageFormat';

const ROW_HEIGHT = 34;
const COMPACT_ROW_HEIGHT = 17;
const CATEGORY_GAP = 8;
const TOP = 22;
const AXIS_HEIGHT = 30;
const ANIMATION_MS = 800;

/** Theme tokens (see app/tailwind.css) for each tier's marks. */
export const TIER_COLOR_VARS: Record<DigitalSupportTier, string> = {
  [DigitalSupportTier.Communication]: '--blue',
  [DigitalSupportTier.Content]: '--orange',
  [DigitalSupportTier.Interfaces]: '--green',
};

type Props = {
  data: CoverageData;
  mode: CoverageMode;
  /** Row to emphasise; the others are faded. */
  highlightFactor?: DigitalSupportFactor;
};

type Hover = { column: number; clientX: number; clientY: number };

type ThemeTokens = {
  foreground: string;
  mutedForeground: string;
  track: string;
  font: string;
  tiers: Record<DigitalSupportTier, string>;
};

function readThemeTokens(): ThemeTokens {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => style.getPropertyValue(name).trim();
  return {
    foreground: token('--foreground'),
    mutedForeground: token('--muted-foreground'),
    track: token('--muted'),
    font: getComputedStyle(document.body).fontFamily,
    tiers: {
      [DigitalSupportTier.Communication]: token(TIER_COLOR_VARS[DigitalSupportTier.Communication]),
      [DigitalSupportTier.Content]: token(TIER_COLOR_VARS[DigitalSupportTier.Content]),
      [DigitalSupportTier.Interfaces]: token(TIER_COLOR_VARS[DigitalSupportTier.Interfaces]),
    },
  };
}

function useThemeTokens(): ThemeTokens {
  const { pageBrightness } = usePageParams().brightness;
  const [tokens, setTokens] = useState(readThemeTokens);
  useEffect(() => {
    // The theme class changes after this effect runs, so read on the next frame.
    const frame = requestAnimationFrame(() => setTokens(readThemeTokens()));
    return () => cancelAnimationFrame(frame);
  }, [pageBrightness]);
  return tokens;
}

function useDevicePixelRatio(): number {
  const [dpr, setDpr] = useState(() => window.devicePixelRatio || 1);
  useEffect(() => {
    const query = window.matchMedia?.(`(resolution: ${dpr}dppx)`);
    if (!query) return;
    const onChange = () => setDpr(window.devicePixelRatio || 1);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [dpr]);
  return dpr;
}

const CoverageStripChart: React.FC<Props> = ({ data, mode, highlightFactor }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState<Hover | null>(null);
  const tokens = useThemeTokens();
  const dpr = useDevicePixelRatio();

  // 0 = equal widths, 1 = sized by speakers.
  const progressRef = useRef(mode === CoverageMode.Speakers ? 1 : 0);
  const [progress, setProgress] = useState(progressRef.current);

  const spans = useMemo(
    () => ({
      [CoverageMode.Languages]: getColumnSpans(data, CoverageMode.Languages),
      [CoverageMode.Speakers]: getColumnSpans(data, CoverageMode.Speakers),
    }),
    [data],
  );

  const isNarrow = width < 640;
  const showCounts = width >= 900;
  const labelWidth = isNarrow ? 96 : showCounts ? 150 : 124;
  const statsWidth = showCounts ? 130 : 52;
  const plotWidth = Math.max(0, width - labelWidth - statsWidth);
  const rowHeight = showCounts ? ROW_HEIGHT : COMPACT_ROW_HEIGHT;
  const rowGap = showCounts ? 5 : 3;

  const rowY = useMemo(() => {
    let y = TOP;
    return data.rows.map((row, i) => {
      if (i > 0 && row.cat !== data.rows[i - 1].cat) y += CATEGORY_GAP;
      const top = y;
      y += rowHeight;
      return top;
    });
  }, [data.rows, rowHeight]);
  const plotBottom = (rowY[rowY.length - 1] ?? TOP) + rowHeight;
  const height = plotBottom + AXIS_HEIGHT;

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    setWidth(el.clientWidth);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const target = mode === CoverageMode.Speakers ? 1 : 0;
    const from = progressRef.current;
    if (from === target) return;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      progressRef.current = target;
      setProgress(target);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / ANIMATION_MS);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      progressRef.current = from + (target - from) * eased;
      setProgress(progressRef.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [mode]);

  const columnBox = useCallback(
    (i: number): [number, number] => {
      const a = spans[CoverageMode.Languages];
      const b = spans[CoverageMode.Speakers];
      const x = a.x[i] + (b.x[i] - a.x[i]) * progress;
      const w = a.w[i] + (b.w[i] - a.w[i]) * progress;
      return [labelWidth + x * plotWidth, w * plotWidth];
    },
    [spans, progress, labelWidth, plotWidth],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width === 0) return;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const { foreground, mutedForeground, track, font } = tokens;
    const bySpeakers = progress >= 0.5;

    ctx.textBaseline = 'middle';
    data.rows.forEach((row, r) => {
      const y = rowY[r];
      const isFocus = highlightFactor === row.factor;
      const isFaded = highlightFactor != null && !isFocus;
      ctx.fillStyle = track;
      ctx.fillRect(labelWidth, y + rowGap / 2, plotWidth, rowHeight - rowGap);

      ctx.globalAlpha = isFaded ? 0.22 : 1;
      ctx.fillStyle = isFocus ? foreground : mutedForeground;
      ctx.font = `${isFocus ? '600 ' : ''}12px ${font}`;
      ctx.textAlign = 'right';
      ctx.fillText(row.label, labelWidth - 10, y + rowHeight / 2, labelWidth - 14);

      ctx.fillStyle = tokens.tiers[row.tier];
      for (const i of row.supported) {
        const [x, w] = columnBox(i);
        ctx.fillRect(x, y + rowGap / 2, Math.max(w, 0.6), rowHeight - rowGap);
      }

      const statX = labelWidth + plotWidth + 10;
      ctx.textAlign = 'left';
      ctx.fillStyle = foreground;
      ctx.font = `600 12px ${font}`;
      const share = bySpeakers
        ? row.speakerCount / (data.totalSpeakers || 1)
        : row.languageCount / (data.languages.length || 1);
      ctx.fillText(formatShare(share), statX, y + rowHeight / 2);
      if (showCounts) {
        ctx.fillStyle = mutedForeground;
        ctx.font = `11px ${font}`;
        ctx.fillText(
          bySpeakers ? 'of speakers' : `${formatCount(row.languageCount)} langs`,
          statX + 48,
          y + rowHeight / 2,
        );
      }
      ctx.globalAlpha = 1;
    });

    ctx.fillStyle = mutedForeground;
    ctx.font = `11px ${font}`;
    ctx.textBaseline = 'top';
    const n = data.languages.length;
    if (!bySpeakers) {
      const step = n > 2000 ? 1000 : n > 200 ? 100 : 10;
      const ticks = [0];
      for (let t = step; t < n; t += step) ticks.push(t);
      const minGap = isNarrow ? 60 : 44;
      let lastX = -Infinity;
      ticks.forEach((t) => {
        const x = labelWidth + (t / n) * plotWidth;
        if (x - lastX < minGap) return;
        lastX = x;
        ctx.textAlign = t === 0 ? 'left' : 'center';
        ctx.fillText(t === 0 ? 'Largest' : formatCount(t), x, plotBottom + 6);
      });
    } else {
      const ticks = isNarrow ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1];
      ticks.forEach((p) => {
        const x = labelWidth + p * plotWidth;
        ctx.textAlign = p === 0 ? 'left' : p === 1 ? 'right' : 'center';
        ctx.fillText(`${Math.round(p * 100)}%`, x, plotBottom + 6);
      });
    }
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'right';
    ctx.fillText(
      bySpeakers ? 'Cumulative speakers, largest language first' : 'Languages ranked by speakers',
      labelWidth + plotWidth,
      TOP - 8,
    );
  }, [
    data,
    width,
    height,
    rowY,
    rowHeight,
    rowGap,
    plotBottom,
    labelWidth,
    plotWidth,
    isNarrow,
    progress,
    columnBox,
    highlightFactor,
    tokens,
    dpr,
  ]);

  // Hide hover mid-animation and for columns that no longer exist.
  const isSettled = progress === 0 || progress === 1;
  const shownHover = hover && isSettled && hover.column < data.languages.length ? hover : null;
  const hoverBox = shownHover ? columnBox(shownHover.column) : null;

  const onPointerMove = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = ev.currentTarget.getBoundingClientRect();
    const mx = ev.clientX - rect.left;
    const my = ev.clientY - rect.top;
    if (mx < labelWidth || mx > labelWidth + plotWidth || my < TOP - 2 || my > plotBottom) {
      setHover(null);
      return;
    }
    const currentMode = progressRef.current >= 0.5 ? CoverageMode.Speakers : CoverageMode.Languages;
    const column = getColumnAt(spans[currentMode], (mx - labelWidth) / plotWidth);
    setHover(column >= 0 ? { column, clientX: ev.clientX, clientY: ev.clientY } : null);
  };

  const summary = data.rows
    .map((row) => `${row.label}: ${formatCount(row.languageCount)} languages`)
    .join(', ');

  return (
    <div ref={containerRef} className="relative w-full">
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height }}
        className="block cursor-crosshair"
        role="img"
        aria-label={`Digital support coverage across ${formatCount(data.languages.length)} languages. ${summary}.`}
        onPointerMove={onPointerMove}
        onPointerLeave={() => setHover(null)}
      />
      {hoverBox && (
        // A DOM outline so hovering doesn't repaint the canvas.
        <div
          aria-hidden
          className="pointer-events-none absolute border border-foreground/70"
          style={{
            left: hoverBox[0] - 0.5,
            top: TOP - 2,
            width: Math.max(1, hoverBox[1]) + 1,
            height: plotBottom - TOP + 2,
          }}
        />
      )}
      {shownHover &&
        // Portal: the backdrop-blur parent would otherwise offset a fixed tooltip.
        createPortal(<CoverageTooltip data={data} hover={shownHover} />, document.body)}
    </div>
  );
};

const CoverageTooltip: React.FC<{ data: CoverageData; hover: Hover }> = ({ data, hover }) => {
  const { lang, pop } = data.languages[hover.column];
  const supported = data.rows.filter((row) => hasColumn(row, hover.column));
  const left = Math.min(hover.clientX + 14, window.innerWidth - 300);

  return (
    <div
      className="pointer-events-none fixed z-50 max-w-[280px] rounded-md border bg-popover px-2.5 py-1.5 text-xs/relaxed text-popover-foreground shadow-md"
      style={{ left, top: hover.clientY + 14 }}
    >
      <div>
        <strong>{lang.nameDisplay}</strong> ({lang.codeDisplay})
      </div>
      <div>{pop > 0 ? `${formatSpeakers(pop)} speakers` : 'Speakers unknown'}</div>
      <div>
        {supported.length} of {data.rows.length} technologies
      </div>
      <div className="text-muted-foreground">
        {supported.map((row) => row.label).join(', ') || 'No tracked support'}
      </div>
    </div>
  );
};

/** Binary search; `supported` is sorted. */
function hasColumn(row: CoverageRow, column: number): boolean {
  let lo = 0;
  let hi = row.supported.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const v = row.supported[mid];
    if (v === column) return true;
    if (v < column) lo = mid + 1;
    else hi = mid - 1;
  }
  return false;
}

export default CoverageStripChart;
