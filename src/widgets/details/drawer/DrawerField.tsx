import { ChevronRightIcon } from 'lucide-react';
import React, { ReactNode, useCallback } from 'react';

import { DetailsFieldType } from '@widgets/details/DetailsTypes';

import { PageParamsContext } from '@features/params/PageParamsContext';
import usePageParams from '@features/params/usePageParams';

import { EntityData } from '@entities/types/EntityTypes';

import { reactNodeToString } from '@shared/lib/stringExportUtils';
import { cn } from '@shared/lib/utils';
import { Button } from '@shared/ui/button';
import ContextIcon from '@shared/ui/ContextIcon';
import CopyButton from '@shared/ui/CopyButton';

type Props<T extends EntityData> = DetailsFieldType<T> & { ent: T };

const DrawerField = <T extends EntityData>(props: Props<T>) => {
  const {
    label,
    description,
    getHasData,
    getContent,
    getExpandedContent,
    getActions,
    getExport,
    showStubWithoutData = false,
    ent,
  } = props;
  const pageParams = usePageParams();
  const [isExpanded, setIsExpanded] = React.useState(false);
  const hasData = getHasData ? getHasData(ent) : !!getContent(ent);
  const expandedContent = getExpandedContent ? getExpandedContent(ent) : undefined;
  const hasExpandedContent = hasData && (!!getActions || !!expandedContent);

  const getText = useCallback(
    () =>
      getExport
        ? getExport(ent)
        : reactNodeToString(
            <PageParamsContext.Provider value={pageParams}>
              {getContent(ent)}
            </PageParamsContext.Provider>,
          ),
    [getContent, getExport, ent, pageParams],
  );

  if (!hasData && !showStubWithoutData) return null;

  return (
    <div>
      <div
        className={cn(
          'grid grid-cols-[minmax(7rem,0.8fr)_minmax(0,1.2fr)] gap-3 px-2 py-2 text-xs/relaxed items-center',
          hasData && hasExpandedContent && 'hover:bg-accent hover:cursor-pointer',
        )}
        onClick={() => hasData && hasExpandedContent && setIsExpanded((prev) => !prev)}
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
                {hasExpandedContent && (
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
      {hasData && isExpanded && hasExpandedContent && (
        <ExpandedContentSection
          actions={getActions ? getActions(ent) : undefined}
          expandedContent={expandedContent}
        />
      )}
    </div>
  );
};

const ExpandedContentSection = ({
  actions,
  expandedContent,
}: {
  actions?: ReactNode;
  expandedContent?: ReactNode;
}) => {
  return (
    <div className="pl-8 pr-2 py-2 text-xs/relaxed flex flex-col gap-2">
      <div className="flex flex-row gap-2">{actions}</div>
      {expandedContent}
    </div>
  );
};

export default DrawerField;
