import React, { useCallback, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { DigitalSupportFactor } from '@entities/tech/digitalSupport/DigitalSupportTypes';

import { CoverageMode, getColumnAt, getColumnSpans } from '../columnSpans';
import { CoverageData } from '../coverageData';
import { formatCount } from '../coverageFormat';

import { getChartLayout, PLOT_TOP } from './chartLayout';
import CoverageTooltip, { Hover } from './CoverageTooltip';
import { useElementWidth } from './useCanvasSize';
import { useCoverageCanvas } from './useCoverageCanvas';
import { useModeProgress } from './useModeProgress';

type Props = {
  data: CoverageData;
  mode: CoverageMode;
  highlightFactor?: DigitalSupportFactor;
};

const CoverageStripChart: React.FC<Props> = ({ data, mode, highlightFactor }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hover, setHover] = useState<Hover | null>(null);
  const width = useElementWidth(containerRef);
  const layout = useMemo(() => getChartLayout(width, data.rows), [width, data.rows]);
  const { labelWidth, plotWidth, plotBottom, height } = layout;
  const [progress, progressRef] = useModeProgress(mode);

  const spans = useMemo(
    () => ({
      [CoverageMode.Languages]: getColumnSpans(data, CoverageMode.Languages),
      [CoverageMode.Speakers]: getColumnSpans(data, CoverageMode.Speakers),
    }),
    [data],
  );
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
  useCoverageCanvas(canvasRef, { data, layout, columnBox, progress, highlightFactor });

  // Hide hover mid-animation and for columns that no longer exist.
  const isSettled = progress === 0 || progress === 1;
  const shownHover = hover && isSettled && hover.column < data.languages.length ? hover : null;
  const hoverBox = shownHover ? columnBox(shownHover.column) : null;

  const onPointerMove = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = ev.currentTarget.getBoundingClientRect();
    const mx = ev.clientX - rect.left;
    const my = ev.clientY - rect.top;
    if (mx < labelWidth || mx > labelWidth + plotWidth || my < PLOT_TOP - 2 || my > plotBottom) {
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
            top: PLOT_TOP - 2,
            width: Math.max(1, hoverBox[1]) + 1,
            height: plotBottom - PLOT_TOP + 2,
          }}
        />
      )}
      {shownHover &&
        // Portal: the backdrop-blur parent would otherwise offset a fixed tooltip.
        createPortal(<CoverageTooltip data={data} hover={shownHover} />, document.body)}
    </div>
  );
};

export default CoverageStripChart;
