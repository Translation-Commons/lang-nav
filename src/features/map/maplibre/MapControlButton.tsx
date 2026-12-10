import React from 'react';

import { Button } from '@shared/ui/button';

// The button's own ring is a faint version of the blue on an active control, so it vanishes on
// one. A gap in the page colour keeps a full-strength ring visible on any button or map.
export const MAP_CONTROL_FOCUS_RING =
  '[&_button]:focus-visible:ring-ring [&_button]:focus-visible:ring-offset-2 [&_button]:focus-visible:ring-offset-background';

type Props = {
  label: string;
  onClick: () => void;
  icon: React.ReactNode;
  // Left out on a plain button, so screen readers don't announce it as "not pressed".
  isOn?: boolean;
};

const MapControlButton: React.FC<Props> = ({ label, onClick, icon, isOn }) => (
  <Button
    aria-label={label}
    title={label}
    aria-pressed={isOn}
    size="icon-lg"
    className="cursor-pointer"
    variant={isOn ? 'default' : 'secondary'}
    onClick={onClick}
  >
    {icon}
  </Button>
);

export default MapControlButton;
