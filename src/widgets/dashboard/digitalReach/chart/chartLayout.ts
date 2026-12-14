import { CoverageData } from '../coverageData';

const ROW_HEIGHT = 34;
const COMPACT_ROW_HEIGHT = 17;
const CATEGORY_GAP = 8;
const AXIS_HEIGHT = 30;
export const PLOT_TOP = 22;

export type ChartLayout = {
  width: number;
  height: number;
  isNarrow: boolean;
  showCounts: boolean;
  labelWidth: number;
  plotWidth: number;
  rowHeight: number;
  rowGap: number;
  rowY: number[];
  plotBottom: number;
};

export function getChartLayout(width: number, rows: CoverageData['rows']): ChartLayout {
  const isNarrow = width < 640;
  const showCounts = width >= 900;
  const labelWidth = isNarrow ? 96 : showCounts ? 150 : 124;
  const statsWidth = showCounts ? 130 : 52;
  const rowHeight = showCounts ? ROW_HEIGHT : COMPACT_ROW_HEIGHT;

  let y = PLOT_TOP;
  const rowY = rows.map((row, i) => {
    if (i > 0 && row.cat !== rows[i - 1].cat) y += CATEGORY_GAP;
    const top = y;
    y += rowHeight;
    return top;
  });
  const plotBottom = (rowY[rowY.length - 1] ?? PLOT_TOP) + rowHeight;

  return {
    width,
    height: plotBottom + AXIS_HEIGHT,
    isNarrow,
    showCounts,
    labelWidth,
    plotWidth: Math.max(0, width - labelWidth - statsWidth),
    rowHeight,
    rowGap: showCounts ? 5 : 3,
    rowY,
    plotBottom,
  };
}
