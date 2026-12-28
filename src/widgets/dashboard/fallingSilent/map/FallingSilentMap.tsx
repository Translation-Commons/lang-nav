import type { ExpressionSpecification } from 'maplibre-gl';
import React, { useMemo } from 'react';

import { colorByProperty, zoomedRadius } from '@features/map/maplibre/dotmap/dotPaint';
import WorldDotMap, { DotHover, DotUnderlay } from '@features/map/maplibre/dotmap/WorldDotMap';

import { RiskStatus } from '@entities/language/vitality/VitalityTypes';

import { FadingLanguage } from '../fallingSilentData';

type Props = {
  langs: FadingLanguage[];
  threshold: number;
  colors: Record<RiskStatus, string>;
  highlightIndex?: number;
  onHover: (hover: DotHover | null) => void;
  onSelect: (index: number) => void;
};

const status: ExpressionSpecification = ['get', 'status'];

const FallingSilentMap: React.FC<Props> = ({ langs, threshold, colors, ...rest }) => {
  const points = useMemo(
    () => langs.map((l) => ({ lngLat: l.lngLat, properties: { status: l.status } })),
    [langs],
  );
  const statusColor = colorByProperty('status', colors, colors[RiskStatus.Extinct]);
  const isLost: ExpressionSpecification = ['>=', status, threshold];

  // A faint halo marks the languages closest to silence while they're still spoken.
  const underlays: DotUnderlay[] = [
    {
      id: 'glow',
      filter: [
        'all',
        ['>=', status, RiskStatus.Severely],
        ['<=', status, RiskStatus.Critically],
        ['<', status, threshold],
      ],
      paint: {
        'circle-color': statusColor,
        'circle-radius': zoomedRadius(6),
        'circle-opacity': 0.1,
        'circle-blur': 0.4,
      },
    },
  ];

  return (
    <WorldDotMap
      {...rest}
      label="World map of languages, each shown as a light"
      points={points}
      underlays={underlays}
      // Lost languages go underneath, then the riskiest on top.
      dotLayout={{ 'circle-sort-key': ['case', isLost, -1, status] }}
      dotPaint={{
        'circle-color': statusColor,
        'circle-radius': zoomedRadius(['case', ['==', status, RiskStatus.Safe], 1.7, 2.2]),
        'circle-opacity': ['case', isLost, 0, ['==', status, RiskStatus.Safe], 0.6, 0.85],
        'circle-stroke-color': statusColor,
        'circle-stroke-width': ['case', isLost, 0.5, 0],
        'circle-stroke-opacity': 0.35,
        // Slow enough to watch the lights go out.
        'circle-opacity-transition': { duration: 900 },
        'circle-stroke-width-transition': { duration: 900 },
      }}
    />
  );
};

export default FallingSilentMap;
