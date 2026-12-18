import React from 'react';

import { formatCount, formatShare } from '../digitalReach/coverageFormat';

import { LossSummary } from './lossSummary';
import { TODAY } from './riskStatus';

const MAX_FAMILIES_LISTED = 10;

type Props = { summary: LossSummary; threshold: number };

const LossPanel: React.FC<Props> = ({ summary, threshold }) => {
  const isToday = threshold === TODAY;
  const { familiesGone } = summary;

  return (
    <div className="flex flex-col gap-5" aria-live="polite">
      <div>
        <div className="text-4xl/none font-semibold tracking-tight tabular-nums">
          {formatCount(summary.remaining)}{' '}
          <span className="text-base font-medium tracking-normal text-muted-foreground">
            of {formatCount(summary.total)}
          </span>
        </div>
        <div className="mt-1 text-xs text-muted-foreground">
          {isToday ? 'rated languages on the map' : 'languages would remain'}
        </div>
      </div>

      <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
        <Stat label="Languages lost" value={formatCount(summary.lost)} />
        <Stat label="Speakers affected" value={formatSpeakers(summary.speakersLost)} />
        <Stat label="Whole families gone" value={formatCount(familiesGone.length)} />
        <Stat label="Isolates gone" value={formatCount(summary.isolatesGone)} />
      </dl>

      <p className="text-xs/relaxed text-muted-foreground">
        {familiesGone.length === 0 ? (
          'No whole families lost.'
        ) : (
          <>
            Families that would fall silent:{' '}
            {familiesGone.slice(0, MAX_FAMILIES_LISTED).map((f, i) => (
              <React.Fragment key={f.name}>
                {i > 0 && ', '}
                <span className="text-foreground">{f.name}</span> ({f.size})
              </React.Fragment>
            ))}
            {familiesGone.length > MAX_FAMILIES_LISTED &&
              `, and ${formatCount(familiesGone.length - MAX_FAMILIES_LISTED)} more`}
            .
          </>
        )}
      </p>

      {!isToday && (
        <div>
          <div className="pb-1.5 text-xs text-muted-foreground">Share lost by region</div>
          <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
            {summary.regions.map((r) => (
              <Stat key={r.region} label={r.region} value={formatShare(r.lost / r.total)} />
            ))}
          </dl>
        </div>
      )}
    </div>
  );
};

const Stat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <>
    <dt>{label}</dt>
    <dd className="text-right font-semibold text-foreground tabular-nums">{value}</dd>
  </>
);

export function formatSpeakers(n: number): string {
  if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return Math.round(n / 1e3) + 'k';
  return String(Math.round(n));
}

export default LossPanel;
