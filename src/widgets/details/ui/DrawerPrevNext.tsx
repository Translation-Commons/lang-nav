import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react';
import React from 'react';

import usePrevNextEntities from '@features/data/context/usePrevNextEntities';
import InternalLinkButton from '@features/params/InternalLinkButton';

import { EntityData } from '@entities/types/EntityTypes';

const DrawerPrevNext: React.FC<{ ent?: EntityData }> = ({ ent }) => {
  const { prev, next } = usePrevNextEntities({ ent });

  return (
    <>
      {prev && (
        <InternalLinkButton
          size="icon"
          variant="ghost"
          params={{ entID: prev.ID }}
          keepOldParams={true}
          showWindowIcon={false}
        >
          <ArrowLeftIcon />
        </InternalLinkButton>
      )}
      {next && (
        <InternalLinkButton
          size="icon"
          variant="ghost"
          params={{ entID: next.ID }}
          keepOldParams={true}
          showWindowIcon={false}
        >
          <ArrowRightIcon />
        </InternalLinkButton>
      )}
    </>
  );
};

export default DrawerPrevNext;
