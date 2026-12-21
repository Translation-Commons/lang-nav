import React from 'react';

import usePageParams from '@features/params/usePageParams';
import { getColorGradientFunction } from '@features/transforms/coloring/getColorGradientFunction';

import Pie from '@shared/ui/Pie';

import { CellDesign, useDigitalSupportContext } from './DigitalSupportContext';
import DigitalSupportScoreMeter from './DigitalSupportScoreMeter';

type Props = {
  score: number;
};

const DigitalSupportCellIcon: React.FC<Props> = ({ score }) => {
  const { colorGradient } = usePageParams();
  const { visible, cellDesign } = useDigitalSupportContext();
  const applyColorGradient = getColorGradientFunction(colorGradient);

  switch (cellDesign) {
    case CellDesign.Meter:
      return (
        <>
          <DigitalSupportScoreMeter score={score} />
          {visible.numbers && (
            <div className="mt-[-4px] text-xs opacity-30">{score.toFixed(0)}</div>
          )}
        </>
      );
    case CellDesign.PartialRectangle:
      return (
        <div className="rounded w-full min-w-4 px-2 text-center relative">
          <div
            className="h-full absolute top-0 left-0 rounded transition-all"
            style={{
              width: score + '%',
              backgroundColor: applyColorGradient(score / 100),
            }}
          />
          {visible.numbers ? (
            <div className="isolate">
              {score < 100 && <span className="opacity-0">0</span>}
              {score < 10 && <span className="opacity-0">0</span>}
              {score.toFixed(0)}
            </div>
          ) : (
            <div className="h-4" />
          )}
        </div>
      );

    case CellDesign.FullRectangle:
      return (
        <div
          className="rounded w-full min-w-4 px-2 text-center transition-all"
          style={{ backgroundColor: applyColorGradient(score / 100) }}
        >
          {visible.numbers ? (
            <>
              {score < 100 && <span className="opacity-0">0</span>}
              {score < 10 && <span className="opacity-0">0</span>}
              {score.toFixed(0)}
            </>
          ) : (
            <div className="h-4" />
          )}
        </div>
      );
    case CellDesign.Pie:
      // pie chart
      return (
        <Pie
          fraction={(score ?? 0) / 100}
          size={visible.numbers ? 24 : 16}
          color={applyColorGradient((score || 0) / 100) ?? 'black'}
          label={visible.numbers ? score.toFixed(0) : ''}
        />
      );
    default:
      throw new Error('Unknown cell design');
  }
};

export default DigitalSupportCellIcon;
