import { formatCount } from '../coverageFormat';

import { ChartLayout, PLOT_TOP } from './chartLayout';
import { ThemeTokens } from './chartTheme';

export function drawCoverageAxis(
  ctx: CanvasRenderingContext2D,
  layout: ChartLayout,
  tokens: ThemeTokens,
  languageCount: number,
  bySpeakers: boolean,
) {
  const { labelWidth, plotWidth, plotBottom, isNarrow } = layout;
  const n = languageCount;
  ctx.fillStyle = tokens.mutedForeground;
  ctx.font = `11px ${tokens.font}`;
  ctx.textBaseline = 'top';

  if (!bySpeakers) {
    const step = n > 2000 ? 1000 : n > 200 ? 100 : 10;
    const minGap = isNarrow ? 60 : 44;
    let lastX = -Infinity;
    for (let t = 0; t < n; t += step) {
      const x = labelWidth + (t / n) * plotWidth;
      if (x - lastX < minGap) continue;
      lastX = x;
      ctx.textAlign = t === 0 ? 'left' : 'center';
      ctx.fillText(t === 0 ? 'Largest' : formatCount(t), x, plotBottom + 6);
    }
  } else {
    const ticks = isNarrow ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1];
    ticks.forEach((p) => {
      ctx.textAlign = p === 0 ? 'left' : p === 1 ? 'right' : 'center';
      ctx.fillText(`${Math.round(p * 100)}%`, labelWidth + p * plotWidth, plotBottom + 6);
    });
  }

  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'right';
  const title = bySpeakers
    ? 'Cumulative speakers, largest language first'
    : 'Languages ranked by speakers';
  ctx.fillText(title, labelWidth + plotWidth, PLOT_TOP - 8);
}
