import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import LangNavPageName from '@pages/LangNavPageName';

import { getNewURLSearchParams } from './getNewURLSearchParams';
import { PageParams } from './PageParamTypes';
import usePageParams from './usePageParams';

type Props = React.PropsWithChildren<{
  ariaCurrent?: boolean;
  className?: string;
  keepOldParams?: boolean;
  newWindow?: boolean;
  page?: LangNavPageName;
  params?: Partial<PageParams>;
  style?: React.CSSProperties;
  title?: string;
}>;

const InternalLink: React.FC<Props> = ({
  ariaCurrent,
  children,
  className,
  keepOldParams = false, // Assuming internal link should reset old page parameters by default
  newWindow,
  page,
  params,
  style,
  title,
}) => {
  const [oldParams] = useSearchParams({});
  const { pageName } = usePageParams();

  const paramsStr = params
    ? '?' + getNewURLSearchParams(page ?? pageName, params, keepOldParams ? oldParams : undefined)
    : '';
  const to = ['/', page ?? pageName, paramsStr].join('');
  return (
    <Link
      aria-current={ariaCurrent}
      className={className}
      to={to}
      title={title ?? to}
      style={style}
      target={newWindow ? '_blank' : undefined}
      rel={newWindow ? 'noopener noreferrer' : undefined}
    >
      {children}
    </Link>
  );
};

export default InternalLink;
