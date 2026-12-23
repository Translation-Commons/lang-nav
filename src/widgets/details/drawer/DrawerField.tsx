import { ChevronRightIcon } from 'lucide-react';
import React, { useCallback } from 'react';

import { DetailsFieldType } from '@widgets/details/DetailsTypes';

import { PageParamsContext } from '@features/params/PageParamsContext';
import usePageParams from '@features/params/usePageParams';

import { EntityData } from '@entities/types/EntityTypes';

import { reactNodeToString } from '@shared/lib/stringExportUtils';
import { Button } from '@shared/ui/button';
import ContextIcon from '@shared/ui/ContextIcon';
import CopyButton from '@shared/ui/CopyButton';

const DrawerField = <T extends EntityData>({
  label,
  description,
  getContent,
  getExpandedContent,
  getActions,
  getHasData,
  showStubWithoutData = false,
  ent,
}: DetailsFieldType<T> & { ent: T }) => {
  const pageParams = usePageParams();
  const [isExpanded, setIsExpanded] = React.useState(false);
  let expandedContent: React.ReactNode = null;
  const hasData = getHasData ? getHasData(ent) : !!getContent(ent);
  if (!hasData && !showStubWithoutData) return null;

  if (getActions)
    expandedContent = (
      <>
        <div className="flex flex-row gap-2">{getActions(ent)}</div>
        {getExpandedContent?.(ent)}
      </>
    );
  const getText = useCallback(
    () =>
      reactNodeToString(
        <PageParamsContext.Provider value={pageParams}>
          {getContent(ent)}
        </PageParamsContext.Provider>,
      ),
    [getContent, ent, pageParams],
  );

  return (
    <div>
      <div
        className={
          'grid grid-cols-[minmax(7rem,0.8fr)_minmax(0,1.2fr)] gap-3 px-2 py-2 text-xs/relaxed items-center' +
          (hasData && expandedContent ? ' hover:bg-accent hover:cursor-pointer' : '')
        }
        onClick={() => hasData && expandedContent && setIsExpanded((prev) => !prev)}
      >
        <dt className="font-medium text-muted-foreground items-center">
          {label} {description && <ContextIcon>{description}</ContextIcon>}
        </dt>
        <dd className="min-w-0 wrap-break-word text-foreground">
          <div className="flex flex-row gap-1 items-center justify-between">
            <div className={!hasData ? 'text-muted-foreground italic' : ''}>
              {getContent(ent) ?? '—'}
            </div>
            {hasData && (
              <div onClick={(e) => e.stopPropagation()}>
                <CopyButton getTextToCopy={getText} variant="ghost" />
                {expandedContent && (
                  <Button
                    onClick={() => setIsExpanded((prev) => !prev)}
                    variant="ghost"
                    size="icon-sm"
                    className="p-1"
                  >
                    <ChevronRightIcon
                      className={'transition-transform' + (isExpanded ? ' rotate-90' : '')}
                    />
                  </Button>
                )}
              </div>
            )}
          </div>
        </dd>
      </div>
      {hasData && isExpanded && expandedContent && (
        <div className="pl-8 pr-2 py-2 text-xs/relaxed flex flex-col gap-2">{expandedContent}</div>
      )}
    </div>
  );
};

export default DrawerField;
