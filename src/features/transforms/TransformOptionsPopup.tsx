import React, { ReactNode } from 'react';

import { Button } from '@shared/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@shared/ui/popover';

// The map's control column only has room for icons. There the popup opens to the left, over the
// map rather than off its edge. `ariaLabel` (such as "Color by") names the button for screen
// readers and starts its tooltip ("Color by: Population").
type ButtonText =
  | { showLabelOnButton?: true; ariaLabel?: string }
  | { showLabelOnButton: false; ariaLabel: string };

// Most popups list labelled options; one with its own layout passes it as children instead.
type Content =
  | { options: Record<string, ReactNode>; children?: never }
  | { options?: never; children: ReactNode };

type Props = ButtonText &
  Content & {
    description?: ReactNode;
    isActive?: boolean;
    icon: ReactNode;
    // What is chosen now, such as the field the entries are coloured by.
    label: string;
    buttonSize?: 'icon-sm' | 'icon-lg';
  };

const PopupContent: React.FC<{ options?: Record<string, ReactNode>; children?: ReactNode }> = ({
  options,
  children,
}) =>
  options ? (
    Object.entries(options).map(([label, component]) => (
      <React.Fragment key={label}>
        <div className="text-right">{label}</div>
        {component}
      </React.Fragment>
    ))
  ) : (
    <div className="col-span-2">{children}</div>
  );

const TransformOptionsPopup: React.FC<Props> = ({
  description,
  isActive = true,
  icon,
  label,
  ariaLabel,
  showLabelOnButton = true,
  options,
  children,
  buttonSize,
}) => {
  return (
    <Popover>
      <PopoverTrigger
        render={
          showLabelOnButton ? (
            <Button
              className="py-2 max-w-60 flex gap-2"
              size={buttonSize}
              variant={isActive ? 'default' : 'outline'}
            >
              {icon}
              {/* Inactive buttons show only the icon: nothing is chosen, or the sort button in the
                  digital support table header has no room for it. */}
              <div className={'truncate' + (isActive ? '' : ' hidden')}>{label}</div>
            </Button>
          ) : (
            <Button
              aria-label={ariaLabel}
              title={`${ariaLabel}: ${label}`}
              size={buttonSize ?? 'icon-lg'}
              variant={isActive ? 'default' : 'secondary'}
            >
              {icon}
            </Button>
          )
        }
      />
      <PopoverContent
        side={showLabelOnButton ? undefined : 'left'}
        className="grid grid-cols-2 gap-2 items-center"
      >
        {description && <div className="col-span-2">{description}</div>}
        <PopupContent options={options}>{children}</PopupContent>
      </PopoverContent>
    </Popover>
  );
};

export default TransformOptionsPopup;
