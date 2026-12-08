import { ChevronRightIcon } from 'lucide-react';
import React, { PropsWithChildren, ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

import { View } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';

import { Toggle } from '@shared/ui/toggle';

type Props = {
  headerOptions?: ReactNode;
  score?: string | number;
  title: string;
  startCollapsed?: boolean;
  isCollapsible?: boolean;
};

/** The element ID of a section's heading, usable as a URL hash to open and scroll to it */
export function getDetailsSectionAnchorID(title: string): string {
  return 'details-' + encodeURIComponent(title);
}

const DetailsSection: React.FC<PropsWithChildren<Props>> = ({
  children,
  headerOptions,
  startCollapsed = false,
  isCollapsible = true,
  score,
  title,
}) => {
  const { view } = usePageParams();
  const { hash } = useLocation();
  const [isOpen, setIsOpen] = React.useState(!startCollapsed || view === View.Details);
  const headingRef = React.useRef<HTMLDivElement>(null);
  const anchorID = getDetailsSectionAnchorID(title);

  // if the section is in the URL anchor. The section may mount after the data loads, long after
  // the browser's own anchor scrolling has given up, so scroll to it once it is rendered.
  React.useEffect(() => {
    if (hash !== '#' + anchorID) return;
    setIsOpen(true);
    const frame = requestAnimationFrame(() =>
      headingRef.current?.scrollIntoView({ block: 'start' }),
    );
    return () => cancelAnimationFrame(frame);
  }, [hash, anchorID]);

  return (
    <div className="flex flex-col mb-4 h-full box-border border border-(--color-button-secondary) rounded-xl text-left">
      <div
        role="heading"
        className={
          'p-4 rounded-md flex flex-row justify-between scroll-mt-4' +
          (isCollapsible ? ' hover:bg-accent cursor-pointer' : '')
        }
        aria-level={2}
        aria-label={title}
        id={anchorID}
        ref={headingRef}
        onClick={() => isCollapsible && setIsOpen((prev) => !prev)}
      >
        <span className="uppercase text-xl tracking-tight">
          {title}
          {score != null && score !== '' && ` (${score})`}
        </span>
        <div className="flex items-center gap-2 self-start">
          <div
            onClick={(e) => {
              // Only allows clicking the header options to open the section, otherwise someone switching views could close the panel when they just want a different option
              e.stopPropagation();
              setIsOpen(true);
            }}
          >
            {headerOptions}
          </div>
          {isCollapsible && (
            <Toggle
              aria-label={isOpen ? 'Collapse section' : 'Expand section'}
              className="cursor-pointer px-0 hover:bg-accent!"
              pressed={isOpen}
              variant="outline"
            >
              <ChevronRightIcon className="transition-transform group-aria-pressed/toggle:rotate-90" />
            </Toggle>
          )}
        </div>
      </div>
      {isOpen && <div className="px-4 pb-4">{children}</div>}
    </div>
  );
};

export default DetailsSection;
