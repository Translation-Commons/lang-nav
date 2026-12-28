import { PauseIcon, PlayIcon, RotateCcwIcon } from 'lucide-react';
import React, { useEffect, useState } from 'react';

import { RiskStatus } from '@entities/language/vitality/VitalityTypes';

import { Button } from '@shared/ui/button';

import LossHeadline from './LossHeadline';
import LossStageStepper from './LossStageStepper';
import { LossSummary } from './lossSummary';
import { LOSS_STAGES, TODAY } from './riskStatus';

// Long enough to read the headline and watch the map fade before the next stage.
const STAGE_MS = 3000;
const LAST_STAGE = LOSS_STAGES.length - 1;

type Props = {
  threshold: number;
  onChange: (threshold: number) => void;
  summary: LossSummary;
  colors: Record<RiskStatus, string>;
};

const LossTimeline: React.FC<Props> = ({ threshold, onChange, summary, colors }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const stageIndex = Math.max(
    0,
    LOSS_STAGES.findIndex((s) => s.threshold === threshold),
  );
  const stage = LOSS_STAGES[stageIndex];
  const isAtEnd = stageIndex === LAST_STAGE;

  useEffect(() => {
    if (!isPlaying) return;
    if (isAtEnd) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => onChange(LOSS_STAGES[stageIndex + 1].threshold), STAGE_MS);
    return () => clearTimeout(timer);
  }, [isPlaying, isAtEnd, stageIndex, onChange]);

  const onPlay = () => {
    if (isPlaying) return setIsPlaying(false);
    // Starting over from the end replays from today, after a beat so the map can refill.
    if (isAtEnd) onChange(TODAY);
    setIsPlaying(true);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <LossHeadline summary={summary} isToday={threshold === TODAY} />
        <Button onClick={onPlay} className="cursor-pointer" size="lg">
          {isPlaying ? <PauseIcon /> : isAtEnd ? <RotateCcwIcon /> : <PlayIcon />}
          {isPlaying ? 'Pause' : isAtEnd ? 'Play again' : 'Play what happens'}
        </Button>
      </div>

      <LossStageStepper
        stageIndex={stageIndex}
        colors={colors}
        onPick={(next) => {
          setIsPlaying(false);
          onChange(next);
        }}
      />

      <p className="min-h-[2.5em] text-sm text-muted-foreground">{stage.detail}</p>
    </div>
  );
};

export default LossTimeline;
