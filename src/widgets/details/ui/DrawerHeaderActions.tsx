import { ArrowUpLeftSquareIcon, XIcon } from 'lucide-react';
import React from 'react';

import LangNavPageName from '@pages/LangNavPageName';

import PinButton from '@features/pagination/PinButton';
import InternalLinkButton from '@features/params/InternalLinkButton';
import usePageParams from '@features/params/usePageParams';

import { EntityData } from '@entities/types/EntityTypes';

import { Button } from '@shared/ui/button';
import { DrawerClose } from '@shared/ui/drawer';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@shared/ui/hover-card';

import DrawerPrevNext from './DrawerPrevNext';

const DrawerHeaderActions: React.FC<{ ent?: EntityData }> = ({ ent }) => {
  const { entType, pageName } = usePageParams();

  return (
    <div className="absolute top-2 right-3 flex gap-2 ">
      {pageName === LangNavPageName.Explore && <DrawerPrevNext ent={ent} />}
      {ent && (
        <HoverCard>
          <HoverCardTrigger
            delay={10}
            render={
              <InternalLinkButton
                variant="ghost"
                page={LangNavPageName.Details}
                params={{ cmpID: ent.ID, entType: ent.type }}
                showWindowIcon={false}
                size="icon"
              >
                <ArrowUpLeftSquareIcon />
              </InternalLinkButton>
            }
          />
          <HoverCardContent className="w-fit">See all details in main view</HoverCardContent>
        </HoverCard>
      )}
      {ent?.type === entType && <PinButton ent={ent} />}
      <DrawerClose
        aria-label="Close details"
        render={
          <Button size="icon" variant="ghost">
            <XIcon />
          </Button>
        }
      />
    </div>
  );
};

export default DrawerHeaderActions;
