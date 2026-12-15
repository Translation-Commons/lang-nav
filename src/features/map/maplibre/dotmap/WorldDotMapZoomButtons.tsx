import { Maximize2Icon, ZoomInIcon, ZoomOutIcon } from 'lucide-react';
import type { Map as MapLibreMapInstance } from 'maplibre-gl';
import React from 'react';

import ZIndex from '@features/layers/ZIndex';
import useZoomButtons from '@features/map/maplibre/view/useZoomButtons';

import { Button } from '@shared/ui/button';

const WorldDotMapZoomButtons: React.FC<{ map?: MapLibreMapInstance }> = ({ map }) => {
  const { zoomIn, zoomOut, resetView } = useZoomButtons(map);
  const buttons = [
    { label: 'Zoom in', onClick: zoomIn, icon: <ZoomInIcon /> },
    { label: 'Zoom out', onClick: zoomOut, icon: <ZoomOutIcon /> },
    { label: 'Reset view', onClick: resetView, icon: <Maximize2Icon /> },
  ];
  return (
    <div
      role="group"
      aria-label="Move the map"
      className="absolute top-2 right-2 flex flex-col gap-1"
      style={{ zIndex: ZIndex.MapZoomControls }}
    >
      {buttons.map(({ label, onClick, icon }) => (
        <Button
          key={label}
          aria-label={label}
          title={label}
          size="icon"
          variant="secondary"
          className="cursor-pointer"
          disabled={!map}
          onClick={onClick}
        >
          {icon}
        </Button>
      ))}
    </div>
  );
};

export default WorldDotMapZoomButtons;
