import { RiskStatus } from '@entities/language/vitality/VitalityTypes';

import { ThemeTokens } from '../../digitalReach/chart/chartTheme';
import { formatCount } from '../../digitalReach/coverageFormat';
import { FadingLanguage } from '../fallingSilentData';
import { formatSpeakers } from '../LossPanel';
import { isLost, RISK_STATUSES } from '../riskStatus';

import {
  Dot,
  DOT_RADIUS,
  getX,
  HEIGHT,
  Median,
  ROW_HEIGHT,
  rowCenter,
  SHORT_LABELS,
  TICKS,
  TOP,
} from './swarmLayout';

type SwarmDrawing = {
  width: number;
  labelWidth: number;
  dots: Dot[];
  medians: Median[];
  langs: FadingLanguage[];
  threshold: number;
  colors: Record<RiskStatus, string>;
  theme: ThemeTokens;
};

export function drawSwarm(
  ctx: CanvasRenderingContext2D,
  { width, labelWidth, dots, medians, langs, threshold, colors, theme }: SwarmDrawing,
): void {
  ctx.clearRect(0, 0, width, HEIGHT);
  const plotBottom = TOP + ROW_HEIGHT * RISK_STATUSES.length;

  ctx.strokeStyle = theme.track;
  ctx.lineWidth = 1;
  ctx.fillStyle = theme.mutedForeground;
  ctx.font = `11px ${theme.font}`;
  ctx.textAlign = 'center';
  for (const tick of TICKS) {
    const x = Math.round(getX(tick, labelWidth, width)) + 0.5;
    ctx.beginPath();
    ctx.moveTo(x, TOP);
    ctx.lineTo(x, plotBottom);
    ctx.stroke();
    ctx.fillText(formatSpeakers(tick), x, plotBottom + 16);
  }

  ctx.textAlign = 'right';
  ctx.font = `12px ${theme.font}`;
  for (const status of RISK_STATUSES) {
    ctx.fillText(SHORT_LABELS[status], labelWidth - 12, rowCenter(status) + 4);
  }

  for (const dot of dots) {
    const { status } = langs[dot.index];
    ctx.globalAlpha = isLost(status, threshold) ? 0.2 : 0.85;
    ctx.fillStyle = colors[status];
    ctx.beginPath();
    ctx.arc(dot.x, dot.y, DOT_RADIUS, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = theme.foreground;
  ctx.fillStyle = theme.foreground;
  ctx.lineWidth = 2;
  ctx.textAlign = 'left';
  ctx.font = `600 11px ${theme.font}`;
  for (const m of medians) {
    ctx.beginPath();
    ctx.moveTo(m.x, m.y - 17);
    ctx.lineTo(m.x, m.y + 17);
    ctx.stroke();
    ctx.fillText(formatCount(m.value), m.x + 5, m.y - 9);
  }
}
