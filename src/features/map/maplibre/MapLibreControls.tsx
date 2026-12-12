import { Maximize2Icon, ZoomInIcon, ZoomOutIcon } from 'lucide-react';
import React from 'react';

import ZIndex from '@features/layers/ZIndex';
import ColorPopupCard from '@features/transforms/coloring/ColorPopupCard';
import FieldFocusSelector from '@features/transforms/fields/FieldFocusSelector';

import { cn } from '@shared/lib/utils';
import { Button } from '@shared/ui/button';

type Props = {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  // A narrow map, such as in the details panel, is too short for full-size buttons.
  isSmall: boolean;
};

const MapLibreControls: React.FC<Props> = ({ zoomIn, zoomOut, resetView, isSmall }) => (
  <div
    className={cn(
      'absolute top-2 right-2 flex flex-col',
      // Popup triggers skip the button's own press nudge, so every button gets the same press.
      '[&_button]:motion-safe:active:scale-[0.97]',
      // The button's own ring is a faint version of the active selectors' blue, so it vanishes on
      // them. A gap in the page colour keeps a full-strength ring visible on any button or map.
      '[&_button]:focus-visible:ring-ring [&_button]:focus-visible:ring-offset-2 [&_button]:focus-visible:ring-offset-background',
      // The buttons come from three components, so a small map sizes them all here. `!` beats the
      // button's own default icon size.
      isSmall ? 'gap-2 [&_button]:size-6! [&_svg]:size-3.5!' : 'gap-3',
    )}
    style={{ zIndex: ZIndex.MapZoomControls }}
  >
    <div role="group" aria-label="Move the map" className="flex flex-col gap-1">
      <MapControlButton label="Zoom in" onClick={zoomIn} icon={<ZoomInIcon />} />
      <MapControlButton label="Zoom out" onClick={zoomOut} icon={<ZoomOutIcon />} />
      <MapControlButton label="Reset view" onClick={resetView} icon={<Maximize2Icon />} />
    </div>
    <div role="group" aria-label="What the dots show" className="flex flex-col gap-1">
      <FieldFocusSelector showLabelOnButton={false} />
      <ColorPopupCard showLabelOnButton={false} />
    </div>
  </div>
);

type ButtonProps = { label: string; onClick: () => void; icon: React.ReactNode };

const MapControlButton: React.FC<ButtonProps> = ({ label, onClick, icon }) => (
  <Button
    aria-label={label}
    title={label}
    size="icon-lg"
    className="cursor-pointer"
    onClick={onClick}
    variant="secondary"
  >
    {icon}
  </Button>
);

export default MapLibreControls;
