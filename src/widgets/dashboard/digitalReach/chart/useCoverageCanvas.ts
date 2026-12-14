import { RefObject, useEffect } from 'react';

import { DigitalSupportFactor } from '@entities/tech/digitalSupport/DigitalSupportTypes';

import { CoverageData } from '../coverageData';

import { ChartLayout } from './chartLayout';
import { useThemeTokens } from './chartTheme';
import { drawCoverageAxis } from './drawCoverageAxis';
import { ColumnBox, drawCoverageRows } from './drawCoverageRows';
import { useDevicePixelRatio } from './useCanvasSize';

type Options = {
  data: CoverageData;
  layout: ChartLayout;
  columnBox: ColumnBox;
  progress: number;
  highlightFactor?: DigitalSupportFactor;
};

export function useCoverageCanvas(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  { data, layout, columnBox, progress, highlightFactor }: Options,
) {
  const tokens = useThemeTokens();
  const dpr = useDevicePixelRatio();

  useEffect(() => {
    const canvas = canvasRef.current;
    const { width, height } = layout;
    if (!canvas || width === 0) return;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const bySpeakers = progress >= 0.5;
    drawCoverageRows(ctx, { data, layout, tokens, columnBox, bySpeakers, highlightFactor });
    drawCoverageAxis(ctx, layout, tokens, data.languages.length, bySpeakers);
  }, [canvasRef, data, layout, columnBox, progress, highlightFactor, tokens, dpr]);
}
