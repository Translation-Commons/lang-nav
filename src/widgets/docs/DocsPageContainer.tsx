import React, { ReactNode } from 'react';

import LangNavPageName from '@pages/LangNavPageName';

import InternalLink from '@features/params/InternalLink';

import ContainErrorsAndSuspense from '@shared/containers/ContainErrorsAndSuspense';
import MainPageBody from '@shared/containers/MainPageBody';

import LargeLangNavLogo from './LargeLangNavLogo';

const EntityDetailsDrawer = React.lazy(() => import('@widgets/details/ui/EntityDetailsDrawer'));

type Props = React.PropsWithChildren<{
  title: ReactNode;
  showDocsLink?: boolean;
}>;

function DocsPageContainer({ children, title, showDocsLink = true }: Props) {
  return (
    <MainPageBody title={<TitleWithLogo title={title} />}>
      <div className="flex flex-col gap-4">
        {showDocsLink && (
          <InternalLink page={LangNavPageName.About}>◀ Documentation Hub</InternalLink>
        )}
        {children}
      </div>
      <ContainErrorsAndSuspense>
        <EntityDetailsDrawer />
      </ContainErrorsAndSuspense>
    </MainPageBody>
  );
}

function TitleWithLogo({ title }: { title?: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <LargeLangNavLogo />
      <span>{title}</span>
    </div>
  );
}

export default DocsPageContainer;
