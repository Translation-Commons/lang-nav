import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import LangNavPageName from '@pages/LangNavPageName';

import { cn } from '@shared/lib/utils';
import { buttonVariants } from '@shared/ui/button';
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
  side?: 'bottom' | 'right';
  size?: 'sm' | 'default' | 'lg';
  style?: React.CSSProperties;
  variant?: 'default' | 'ghost' | 'outline' | 'link' | 'active';
}>;

const HoverableInternalLink: React.FC<Props> = ({
  children,
  className,
  hoverContent,
  keepOldParams = false, // Assuming internal link should reset old page parameters by default
  newWindow,
  page = LangNavPageName.Explore,
  params,
  side = 'bottom',
  size = 'default',
  style,
  variant = 'link',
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
        className={variant === 'link' ? 'hoverableText underline decoration-dotted' : undefined}
        render={
          <Link
            className={cn(variant != 'link' && buttonVariants({ variant, size }), className)}
            to={to}
            style={style}
            target={newWindow ? '_blank' : undefined}
            rel={newWindow ? 'noopener noreferrer' : undefined}
          >
            {children}
          </Link>
        }
      />
      <HoverCardContent className="w-fit max-w-[400px]" side={side}>
        {hoverContent}
      </HoverCardContent>
    </HoverCard>
  );
};

export default HoverableInternalLink;
