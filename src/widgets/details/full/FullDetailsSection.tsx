import { ChevronRightIcon } from 'lucide-react';
import React from 'react';
import { useLocation } from 'react-router-dom';

import { EntityData } from '@entities/types/EntityTypes';

import { Toggle } from '@shared/ui/toggle';

import { DetailsSectionType } from '../DetailsTypes';
import DetailsField from '../ui/DetailsField';

type Props<T extends EntityData> = DetailsSectionType<T> & { ent: T };

/** The element ID of a section's heading, usable as a URL hash to open and scroll to it */
export function getDetailsSectionAnchorID(title: string): string {
  return 'details-' + encodeURIComponent(title);
}

const FullDetailsSection = <T extends EntityData>({
  startCollapsed = false,
  isCollapsible = true,
  title,
  getContent,
  fields,
  ent,
}: Props<T>) => {
  const { hash } = useLocation();
  const [isOpen, setIsOpen] = React.useState(!startCollapsed);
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
    <div className="flex flex-col h-full box-border border border-(--color-secondary) rounded-xl text-left">
      <div
        role="heading"
        className={
          'p-4 rounded-xl flex flex-row justify-between scroll-mt-4' +
          (isCollapsible ? ' hover:bg-accent cursor-pointer' : '')
        }
        aria-level={2}
        aria-label={title}
        id={anchorID}
        ref={headingRef}
        onClick={() => isCollapsible && setIsOpen((prev) => !prev)}
      >
        <span className="uppercase text-xl tracking-tight">{title}</span>
        <div className="flex items-center gap-2 self-start">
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
      <div className="flex flex-col gap-4 px-4 mb-4">
        {isOpen && getContent && <div>{getContent(ent)}</div>}
        {isOpen && fields && (
          <div>
            {fields.map(
              (field) =>
                (field.getHasData ? field.getHasData(ent) : !!field.getContent(ent)) && (
                  <DetailsField
                    key={field.label}
                    title={field.label}
                    description={field.description}
                  >
                    {(field.getExpandedContent && field.getExpandedContent(ent)) ||
                      field.getContent(ent)}
                  </DetailsField>
                ),
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FullDetailsSection;
