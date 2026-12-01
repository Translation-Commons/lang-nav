import React from 'react';

import usePageParams from '@features/params/usePageParams';
import { getColorGradientFunction } from '@features/transforms/coloring/getColorGradientFunction';

import Pie from '@shared/ui/Pie';

import { CellDesign, useDigitalSupportContext } from './DigitalSupportContext';

type Props = {
  score: number;
};

const DigitalSupportCellIcon: React.FC<Props> = ({ score }) => {
  const { colorGradient } = usePageParams();
  const { showValues, cellDesign } = useDigitalSupportContext();
  const applyColorGradient = getColorGradientFunction(colorGradient);

  switch (cellDesign) {
    case CellDesign.Meter:
      return (
        <>
          <meter
            min={0} // Extinct
            low={30} // Rarely supported -- below this, the meter is colored red
            high={75} // -- below this, the meter is colored yellow
            optimum={85} // Functional just not always fully supported -- tells the renderer that high and above is green
            max={100} // Fully supported
            value={score}
            className="w-full min-w-4"
          ></meter>
          {showValues && <div className="mt-[-4px] text-xs opacity-30">{score.toFixed(0)}</div>}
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
          {showValues ? (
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
          {showValues ? (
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
          fraction={score / 100}
          size={showValues ? 24 : 16}
          color={applyColorGradient(score / 100)}
          label={showValues ? score.toFixed(0) : ''}
        />
      );
    default:
      throw new Error('Unknown cell design');
  }
};

export default DigitalSupportCellIcon;
