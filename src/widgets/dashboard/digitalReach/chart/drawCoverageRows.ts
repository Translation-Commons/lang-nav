import { DigitalSupportFactor } from '@entities/tech/digitalSupport/DigitalSupportTypes';

import { CoverageData } from '../coverageData';
import { formatCount, formatShare } from '../coverageFormat';

import { ChartLayout } from './chartLayout';
import { ThemeTokens } from './chartTheme';

export type ColumnBox = (column: number) => [x: number, width: number];

type Options = {
  data: CoverageData;
  layout: ChartLayout;
  tokens: ThemeTokens;
  columnBox: ColumnBox;
  bySpeakers: boolean;
  highlightFactor?: DigitalSupportFactor;
};

export function drawCoverageRows(ctx: CanvasRenderingContext2D, options: Options) {
  const { data, layout, tokens, columnBox, bySpeakers, highlightFactor } = options;
  const { labelWidth, plotWidth, rowHeight, rowGap, rowY, showCounts } = layout;
  const { foreground, mutedForeground, track, font } = tokens;
  const statX = labelWidth + plotWidth + 10;

  ctx.textBaseline = 'middle';
  data.rows.forEach((row, r) => {
    const y = rowY[r];
    const midY = y + rowHeight / 2;
    const isFocus = highlightFactor === row.factor;
    ctx.fillStyle = track;
    ctx.fillRect(labelWidth, y + rowGap / 2, plotWidth, rowHeight - rowGap);

    ctx.globalAlpha = highlightFactor != null && !isFocus ? 0.22 : 1;
    ctx.fillStyle = isFocus ? foreground : mutedForeground;
    ctx.font = `${isFocus ? '600 ' : ''}12px ${font}`;
    ctx.textAlign = 'right';
    ctx.fillText(row.label, labelWidth - 10, midY, labelWidth - 14);

    ctx.fillStyle = tokens.tiers[row.tier];
    for (const i of row.supported) {
      const [x, w] = columnBox(i);
      ctx.fillRect(x, y + rowGap / 2, Math.max(w, 0.6), rowHeight - rowGap);
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = foreground;
    ctx.font = `600 12px ${font}`;
    const share = bySpeakers
      ? row.speakerCount / (data.totalSpeakers || 1)
      : row.languageCount / (data.languages.length || 1);
    ctx.fillText(formatShare(share), statX, midY);
    if (showCounts) {
      ctx.fillStyle = mutedForeground;
      ctx.font = `11px ${font}`;
      const count = bySpeakers ? 'of speakers' : `${formatCount(row.languageCount)} langs`;
      ctx.fillText(count, statX + 48, midY);
    }
    ctx.globalAlpha = 1;
  });
}
