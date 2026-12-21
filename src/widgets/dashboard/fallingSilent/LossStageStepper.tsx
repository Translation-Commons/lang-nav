import React from 'react';

import { RiskStatus } from '@entities/language/vitality/VitalityTypes';

import { cn } from '@shared/lib/utils';

import { LOSS_STAGES, TODAY } from './riskStatus';

const LAST_STAGE = LOSS_STAGES.length - 1;

type Props = {
  stageIndex: number;
  colors: Record<RiskStatus, string>;
  onPick: (threshold: number) => void;
};

const LossStageStepper: React.FC<Props> = ({ stageIndex, colors, onPick }) => (
  <div role="group" aria-label="Stages of loss" className="relative">
    {/* The track runs between the first and last stops, each centred in a fifth. */}
    <div aria-hidden className="absolute top-2 right-[10%] left-[10%] h-0.5 bg-muted" />
    <div
      aria-hidden
      className="absolute top-2 left-[10%] h-0.5 bg-foreground/70 transition-[width] duration-700"
      style={{ width: `${(stageIndex / LAST_STAGE) * 80}%` }}
    />
    <ol className="relative grid grid-cols-5">
      {LOSS_STAGES.map((s, i) => {
        const isReached = i <= stageIndex && s.threshold !== TODAY;
        const color = s.threshold === TODAY ? undefined : colors[s.threshold as RiskStatus];
        return (
          <li key={s.threshold} className="flex justify-center">
            <button
              type="button"
              data-slot="story-button"
              aria-current={i === stageIndex ? 'step' : undefined}
              onClick={() => onPick(s.threshold)}
              className="group flex cursor-pointer flex-col items-center gap-1.5 px-1 text-center"
            >
              <span
                aria-hidden
                className={cn(
                  'size-4.5 rounded-full border-2 bg-background transition-colors duration-500',
                  i === stageIndex &&
                    'ring-2 ring-foreground/60 ring-offset-2 ring-offset-background',
                )}
                style={{
                  borderColor: color ?? 'var(--color-foreground)',
                  background: isReached ? color : undefined,
                }}
              />
              <span
                className={cn(
                  'text-xs/snug',
                  i === stageIndex
                    ? 'font-semibold text-foreground'
                    : 'text-muted-foreground group-hover:text-foreground',
                )}
              >
                {s.label}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  </div>
);

export default LossStageStepper;
