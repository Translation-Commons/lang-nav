import React, { ReactNode } from 'react';

import { Button } from '@shared/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@shared/ui/popover';

type Props = {
  description?: ReactNode;
  isActive?: boolean;
  label: ReactNode;
  // The map's control column only has room for icons, so this names the button for screen readers.
  // Its popup opens to the left, over the map rather than off its edge.
  compactLabel?: string;
  // Read out after the name, such as the field chosen now.
  title?: string;
  options: Record<string, ReactNode>;
  buttonSize?: 'icon-sm' | 'icon-lg';
};

const TransformOptionsPopup: React.FC<Props> = ({
  description,
  isActive = true,
  label,
  compactLabel,
  title,
  options,
  buttonSize,
}) => {
  return (
    <Popover>
      <PopoverTrigger
        render={
          compactLabel ? (
            <Button
              aria-label={compactLabel}
              title={title ?? compactLabel}
              size={buttonSize ?? 'icon-lg'}
              className="cursor-pointer"
              variant={isActive ? 'default' : 'secondary'}
            >
              {label}
            </Button>
          ) : (
            <Button
              className="py-2 max-w-60 rounded-md flex items-center gap-2 cursor-pointer"
              size={buttonSize}
              variant={isActive ? 'default' : 'outline'}
            >
              {label}
            </Button>
          )
        }
      />
      <PopoverContent
        side={compactLabel ? 'left' : undefined}
        className="grid grid-cols-2 gap-2 items-center"
      >
        {description && <div className="col-span-2">{description}</div>}
        {Object.entries(options).map(([label, component]) => (
          <React.Fragment key={label}>
            <div className="text-right">{label}</div>
            {component}
          </React.Fragment>
        ))}
      </PopoverContent>
    </Popover>
  );
};

export default TransformOptionsPopup;
