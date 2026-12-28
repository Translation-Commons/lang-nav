import React, { Suspense, useMemo } from 'react';

import { WORLD_ASPECT_RATIO } from '@features/map/maplibre/dotmap/worldAspectRatio';
import type { DotHover as MapHover } from '@features/map/maplibre/dotmap/WorldDotMap';
import MapErrorBoundary from '@features/map/maplibre/MapErrorBoundary';

import { RiskStatus } from '@entities/language/vitality/VitalityTypes';

import { formatCount } from '../digitalReach/coverageFormat';

import { FadingLanguage } from './fallingSilentData';
import LossPanel from './LossPanel';
import { getStatusCounts, LossSummary } from './lossSummary';
import LossTimeline from './LossTimeline';
import { RISK_STATUS_LABELS, RISK_STATUSES } from './riskStatus';

// MapLibre is large, so it only downloads once this dashboard is opened.
const FallingSilentMap = React.lazy(() => import('./map/FallingSilentMap'));

type Props = {
  langs: FadingLanguage[];
  threshold: number;
  onThresholdChange: (threshold: number) => void;
  summary: LossSummary;
  colors: Record<RiskStatus, string>;
  highlightIndex?: number;
  onHover: (hover: MapHover | null) => void;
  onSelect: (index: number) => void;
};

const LossMapCard: React.FC<Props> = ({
  langs,
  threshold,
  onThresholdChange,
  summary,
  colors,
  highlightIndex,
  onHover,
  onSelect,
}) => {
  const counts = useMemo(() => getStatusCounts(langs), [langs]);

  return (
    <div className="grid overflow-hidden rounded-xl border lg:grid-cols-[1fr_290px]">
      <div className="flex min-w-0 flex-col gap-3 p-4">
        <LossTimeline
          threshold={threshold}
          onChange={onThresholdChange}
          summary={summary}
          colors={colors}
        />
        <div
          className="relative w-full overflow-hidden rounded-lg"
          style={{ aspectRatio: WORLD_ASPECT_RATIO }}
        >
          <MapErrorBoundary>
            <Suspense>
              <FallingSilentMap
                langs={langs}
                threshold={threshold}
                colors={colors}
                highlightIndex={highlightIndex}
                onHover={onHover}
                onSelect={onSelect}
              />
            </Suspense>
          </MapErrorBoundary>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {RISK_STATUSES.map((status) => (
            <li key={status} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-2 rounded-full"
                style={{ background: colors[status] }}
              />
              <span className="text-foreground">{RISK_STATUS_LABELS[status]}</span>
              {formatCount(counts[status])}
            </li>
          ))}
        </ul>
      </div>
      <aside aria-label="What would be lost" className="border-t p-4 lg:border-t-0 lg:border-l">
        <LossPanel summary={summary} threshold={threshold} />
      </aside>
    </div>
  );
};

export default LossMapCard;
