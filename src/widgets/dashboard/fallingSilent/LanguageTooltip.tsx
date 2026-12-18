import React from 'react';
import { createPortal } from 'react-dom';

import { formatCount } from '../digitalReach/coverageFormat';

import { FadingLanguage } from './fallingSilentData';
import { RISK_STATUS_LABELS } from './riskStatus';

type Props = { lang: FadingLanguage; clientX: number; clientY: number };

const LanguageTooltip: React.FC<Props> = ({ lang: l, clientX, clientY }) =>
  // Portal: a backdrop-blur parent would otherwise offset a fixed tooltip.
  createPortal(
    <div
      className="pointer-events-none fixed z-50 max-w-[260px] rounded-md border bg-popover px-2.5 py-1.5 text-xs/relaxed text-popover-foreground shadow-md"
      style={{ left: Math.min(clientX + 14, window.innerWidth - 280), top: clientY + 14 }}
    >
      <div>
        <strong>{l.lang.nameDisplay}</strong> ({l.lang.codeDisplay})
      </div>
      <div>{RISK_STATUS_LABELS[l.status]}</div>
      <div>
        {l.pop > 0 ? `${formatCount(Math.max(1, Math.round(l.pop)))} speakers` : 'Speakers unknown'}
      </div>
      <div className="text-muted-foreground">
        {l.family ?? 'Isolate'}
        {l.region && ` · ${l.region}`}
      </div>
    </div>,
    document.body,
  );

export default LanguageTooltip;
