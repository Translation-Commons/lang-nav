import React, { useEffect, useMemo, useRef, useState } from 'react';

import { RiskStatus } from '@entities/language/vitality/VitalityTypes';

import { useThemeTokens } from '../digitalReach/chart/chartTheme';
import { useDevicePixelRatio, useElementWidth } from '../digitalReach/chart/useCanvasSize';
import { formatCount } from '../digitalReach/coverageFormat';

import { FadingLanguage } from './fallingSilentData';
import LanguageTooltip from './LanguageTooltip';
import { getMedianSpeakers } from './lossSummary';
import { RISK_STATUS_LABELS, RISK_STATUSES } from './riskStatus';
import { drawSwarm } from './swarm/drawSwarm';
import { Dot, HEIGHT, HOVER_RADIUS_PX, LABEL_WIDTH, layoutSwarm } from './swarm/swarmLayout';

type Props = {
  langs: FadingLanguage[];
  threshold: number;
  colors: Record<RiskStatus, string>;
};

const SpeakerSwarm: React.FC<Props> = ({ langs, threshold, colors }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const width = useElementWidth(containerRef);
  const dpr = useDevicePixelRatio();
  const theme = useThemeTokens();
  const [hover, setHover] = useState<{ dot: Dot; clientX: number; clientY: number } | null>(null);

  const labelWidth = LABEL_WIDTH;
  const { dots, medians } = useMemo(
    () => layoutSwarm(langs, labelWidth, width),
    [langs, labelWidth, width],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || width === 0) return;
    canvas.width = width * dpr;
    canvas.height = HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawSwarm(ctx, { width, labelWidth, dots, medians, langs, threshold, colors, theme });
  }, [dots, medians, langs, threshold, colors, theme, width, dpr, labelWidth]);

  const onPointerMove = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = ev.currentTarget.getBoundingClientRect();
    const mx = ev.clientX - rect.left;
    const my = ev.clientY - rect.top;
    let best: Dot | null = null;
    let bestDist = HOVER_RADIUS_PX ** 2;
    for (const dot of dots) {
      const d = (dot.x - mx) ** 2 + (dot.y - my) ** 2;
      if (d < bestDist) {
        bestDist = d;
        best = dot;
      }
    }
    setHover(best ? { dot: best, clientX: ev.clientX, clientY: ev.clientY } : null);
  };

  const summary = RISK_STATUSES.map((status) => {
    const median = getMedianSpeakers(langs, status);
    return `${RISK_STATUS_LABELS[status]}: median ${median != null ? formatCount(median) : 'unknown'} speakers`;
  }).join('; ');

  return (
    <div ref={containerRef} className="relative w-full">
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: HEIGHT }}
        className="block cursor-crosshair"
        role="img"
        aria-label={`Languages by number of speakers, grouped by status. ${summary}.`}
        onPointerMove={onPointerMove}
        onPointerLeave={() => setHover(null)}
      />
      {hover && (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute size-2.5 -translate-1/2 rounded-full border-[1.5px] border-foreground"
            style={{ left: hover.dot.x, top: hover.dot.y }}
          />
          <LanguageTooltip
            lang={langs[hover.dot.index]}
            clientX={hover.clientX}
            clientY={hover.clientY}
          />
        </>
      )}
    </div>
  );
};

export default SpeakerSwarm;
