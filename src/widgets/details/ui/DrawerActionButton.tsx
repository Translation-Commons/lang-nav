import React from 'react';

import LangNavPageName from '@pages/LangNavPageName';

import { getViewIcon } from '@widgets/controls/selectors/ViewDisplay';

import InternalLinkButton from '@features/params/InternalLinkButton';
import { PageParams, View } from '@features/params/PageParamTypes';

type Props = {
  view: View;
  baseParams: Partial<PageParams>;
};

const DrawerActionButton: React.FC<Props> = ({ view, baseParams }) => {
  return (
    <InternalLinkButton page={LangNavPageName.Explore} params={{ ...baseParams, view }}>
      {getViewIcon(view)} {view}
    </InternalLinkButton>
  );
};

export default DrawerActionButton;
