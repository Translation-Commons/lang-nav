import React from 'react';

import { cn } from '@shared/lib/utils';

import { CoverageMode } from '../columnSpans';

const OPTIONS: [CoverageMode, string][] = [
  [CoverageMode.Languages, 'Count languages'],
  [CoverageMode.Speakers, 'Count people'],
];

const ModeSwitch: React.FC<{
  mode: CoverageMode;
  setMode: (mode: CoverageMode) => void;
}> = ({ mode, setMode }) => (
  <div role="group" aria-label="Column width" className="flex gap-4 text-xs">
    {OPTIONS.map(([value, label]) => (
      <button
        key={value}
        type="button"
        data-slot="story-button"
        aria-pressed={mode === value}
        onClick={() => setMode(value)}
        className={cn(
          'cursor-pointer border-b pb-0.5 transition-colors',
          mode === value
            ? 'border-foreground text-foreground'
            : 'border-transparent text-muted-foreground hover:text-foreground',
        )}
      >
        {label}
      </button>
    ))}
  </div>
);

export default ModeSwitch;
