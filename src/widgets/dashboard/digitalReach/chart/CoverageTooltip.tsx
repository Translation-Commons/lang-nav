import React from 'react';

import CountOfPeople from '@shared/ui/CountOfPeople';

import { CoverageData, CoverageRow } from '../coverageData';

export type Hover = { column: number; clientX: number; clientY: number };

const CoverageTooltip: React.FC<{ data: CoverageData; hover: Hover }> = ({ data, hover }) => {
  const { lang, pop } = data.languages[hover.column];
  const supported = data.rows.filter((row) => hasColumn(row, hover.column));
  const left = Math.min(hover.clientX + 14, window.innerWidth - 300);

  return (
    <div
      className="pointer-events-none fixed z-50 max-w-[280px] rounded-md border bg-popover px-2.5 py-1.5 text-xs/relaxed text-popover-foreground shadow-md"
      style={{ left, top: hover.clientY + 14 }}
    >
      <div>
        <strong>{lang.nameDisplay}</strong> ({lang.codeDisplay})
      </div>
      <div>
        {pop > 0 ? (
          <>
            <CountOfPeople count={pop} compact /> speakers
          </>
        ) : (
          'Speakers unknown'
        )}
      </div>
      <div>
        {supported.length} of {data.rows.length} technologies
      </div>
      <div className="text-muted-foreground">
        {supported.map((row) => row.label).join(', ') || 'No tracked support'}
      </div>
    </div>
  );
};

/** Binary search; `supported` is sorted. */
function hasColumn(row: CoverageRow, column: number): boolean {
  let lo = 0;
  let hi = row.supported.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const v = row.supported[mid];
    if (v === column) return true;
    if (v < column) lo = mid + 1;
    else hi = mid - 1;
  }
  return false;
}

export default CoverageTooltip;
