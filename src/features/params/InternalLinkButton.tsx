import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react';
import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import LangNavPageName from '@pages/LangNavPageName';

import { cn } from '@shared/lib/utils';
import { buttonVariants } from '@shared/ui/button';

import { getNewURLSearchParams } from './getNewURLSearchParams';
import { PageParams } from './PageParamTypes';
import usePageParams from './usePageParams';

type Props = React.PropsWithChildren<{
  className?: string;
  page?: LangNavPageName;
  params?: Partial<PageParams>;
  /** Element ID on the destination page to jump to, without the leading `#` */
  hash?: string;
  keepOldParams?: boolean;
  newWindow?: boolean;
  variant?: 'outline' | 'secondary' | 'default' | 'ghost' | 'active';
  size?: 'sm' | 'default' | 'lg' | 'icon';
  showWindowIcon?: boolean;
}>;

const InternalLinkButton: React.FC<Props> = ({
  className,
  page,
  params,
  hash,
  children,
  newWindow,
  keepOldParams = false, // Assuming internal link should reset old page parameters by default
  variant = 'outline',
  size = 'sm',
  showWindowIcon = true,
}) => {
  const { pageName } = usePageParams();
  page ??= pageName;

  const [oldParams] = useSearchParams({});
  const query = params
    ? getNewURLSearchParams(page, params, keepOldParams ? oldParams : undefined)
    : '';
  const url = useMemo(
    () => '/' + page + (query ? '?' + query : '') + (hash ? '#' + hash : ''),
    [query, page, hash],
  );

  return (
    <Link
      to={url}
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      target={newWindow ? '_blank' : undefined}
      rel={newWindow ? 'noopener noreferrer' : undefined}
    >
      {children} {showWindowIcon && (newWindow ? <ArrowUpRightIcon /> : <ArrowRightIcon />)}
    </Link>
  );
};

export default InternalLinkButton;
