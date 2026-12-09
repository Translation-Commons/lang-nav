import React from 'react';

import { Button } from '@shared/ui/button';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@shared/ui/hover-card';

import { getLanguageUseDescription, getLanguageUseLabel } from '@strings/LanguageUseStrings';

import LanguageUse from './LanguageUse';
import LanguageUseIcon from './LanguageUseIcon';

type Props = {
  use: LanguageUse;
  onToggle?: () => void;
  variant?: 'outline' | 'ghost';
  colored: boolean;
};

const LanguageUseButton: React.FC<Props> = ({
  use = LanguageUse.Undetermined,
  onToggle,
  variant = 'ghost',
  colored,
}) => {
  return (
    <HoverCard>
      <HoverCardTrigger
        render={
          <Button
            variant={variant}
            title={getLanguageUseLabel(use)}
            onClick={() => onToggle && onToggle()}
            className={onToggle ? 'cursor-pointer' : 'cursor-help'}
            size="icon-sm"
          >
            <LanguageUseIcon use={use} colored={colored} />
          </Button>
        }
      />
      <HoverCardContent>
        <div className="font-bold">{getLanguageUseLabel(use)}</div>
        {getLanguageUseDescription(use)}
      </HoverCardContent>
    </HoverCard>
  );
};

export default LanguageUseButton;
