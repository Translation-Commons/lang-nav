import { Maximize2Icon, ZoomInIcon, ZoomOutIcon } from 'lucide-react';
import React from 'react';

import ZIndex from '@features/layers/ZIndex';

import { Button } from '@shared/ui/button';

type Props = { zoomIn: () => void; zoomOut: () => void; resetView: () => void };

const MapLibreControls: React.FC<Props> = ({ zoomIn, zoomOut, resetView }) => (
  <div
    role="group"
    aria-label="Move the map"
    className="absolute top-2 right-2 flex flex-col gap-1"
    style={{ zIndex: ZIndex.MapZoomControls }}
  >
    <MapControlButton label="Zoom in" onClick={zoomIn} icon={<ZoomInIcon />} />
    <MapControlButton label="Zoom out" onClick={zoomOut} icon={<ZoomOutIcon />} />
    <MapControlButton label="Reset view" onClick={resetView} icon={<Maximize2Icon />} />
  </div>
);

type ButtonProps = { label: string; onClick: () => void; icon: React.ReactNode };

const MapControlButton: React.FC<ButtonProps> = ({ label, onClick, icon }) => (
  <Button
    aria-label={label}
    title={label}
    className="h-8 w-8 cursor-pointer"
    onClick={onClick}
    variant="secondary"
  >
    {icon}
  </Button>
);

export default MapLibreControls;
