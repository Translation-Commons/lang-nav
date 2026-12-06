import { ChevronRightIcon } from 'lucide-react';
import React, { PropsWithChildren, ReactNode, useId, useState } from 'react';

import { cn } from '@shared/lib/utils';
import { Button } from '@shared/ui/button';

import DigitalSupportScore from './DigitalSupportScore';

type Props = PropsWithChildren<{
  title: ReactNode;
  /** Shown before the title, eg. a support status. Pass `null` to keep the space so titles line up. */
  icon?: ReactNode;
  /** A short muted note before the score, eg. the support status in words. */
  label?: string;
  score?: number;
  defaultExpanded?: boolean;
}>;

/**
 * One line of the digital support scorecard (a tier, category or factor) that expands to show
 * what is inside it. Typography is inherited so nested rows stay the same size.
 */
const DigitalSupportScoreRow: React.FC<Props> = ({
  children,
  title,
  icon,
  label,
  score,
  defaultExpanded = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const contentId = useId();

  return (
    <li>
      <Button
        aria-controls={contentId}
        aria-expanded={isExpanded}
        className="h-auto w-full cursor-pointer justify-start gap-2 px-2 py-1.5 text-left text-[length:inherit] font-normal aria-expanded:bg-transparent"
        onClick={() => setIsExpanded((prev) => !prev)}
        variant="ghost"
      >
        <ChevronRightIcon
          aria-hidden="true"
          className={cn(
            'size-4 shrink-0 text-muted-foreground transition-transform',
            isExpanded && 'rotate-90',
          )}
        />
        {/* The spaces between parts keep the button's accessible name readable */}
        {icon !== undefined && (
          <span className="flex size-4 shrink-0 items-center justify-center [&_svg]:size-4">
            {icon}
          </span>
        )}{' '}
        <span className="min-w-0 flex-1 truncate">{title}</span>{' '}
        {label && (
          <span
            className="hidden min-w-0 max-w-[40%] truncate text-muted-foreground sm:block"
            title={label}
          >
            {label}
          </span>
        )}{' '}
        {score != null && <DigitalSupportScore score={score} />}
      </Button>
      <div id={contentId}>{isExpanded && children}</div>
    </li>
  );
};

export default DigitalSupportScoreRow;
