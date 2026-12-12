import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { LangNavPageName } from '@app/PageRoutes';

import { HoverCard, HoverCardContent, HoverCardTrigger } from '@shared/ui/hover-card';

import { getNewURLSearchParams } from './getNewURLSearchParams';
import { PageParams } from './PageParamTypes';

type Props = React.PropsWithChildren<{
  className?: string;
  hoverContent?: React.ReactNode;
  keepOldParams?: boolean;
  newWindow?: boolean;
  page?: LangNavPageName;
  params?: Partial<PageParams>;
  style?: React.CSSProperties;
}>;

const HoverableInternalLink: React.FC<Props> = ({
  children,
  className,
  hoverContent,
  keepOldParams = false, // Assuming internal link should reset old page parameters by default
  newWindow,
  page = LangNavPageName.Explore,
  params,
  style,
}) => {
  const [oldParams] = useSearchParams({});
  const paramsStr = params
    ? '?' + getNewURLSearchParams(page, params, keepOldParams ? oldParams : undefined)
    : '';
  const to = ['/', page, paramsStr].join('');

  return (
    <HoverCard>
      <HoverCardTrigger
        data-testid="hoverable"
        delay={300}
        className="hoverableText underline decoration-dotted"
        render={
          <Link
            className={className}
            to={to}
            style={style}
            target={newWindow ? '_blank' : undefined}
            rel={newWindow ? 'noopener noreferrer' : undefined}
          >
            {children}
          </Link>
        }
      />
      <HoverCardContent className="w-fit max-w-[400px]">{hoverContent}</HoverCardContent>
    </HoverCard>
  );
};

export default HoverableInternalLink;
