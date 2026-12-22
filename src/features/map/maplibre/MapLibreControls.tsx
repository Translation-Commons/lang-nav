import { Maximize2Icon, ZoomInIcon, ZoomOutIcon } from 'lucide-react';
import React from 'react';

import ZIndex from '@features/layers/ZIndex';
import MapControlButton, { MAP_CONTROL_FOCUS_RING } from '@features/map/maplibre/MapControlButton';
import { MapOptionsPopover, MapViewToggles } from '@features/map/maplibre/MapViewToggles';
import type { ProjectionControl } from '@features/map/maplibre/ProjectionChoices';
import ProjectionPicker from '@features/map/maplibre/ProjectionPicker';
import ColorPopupCard from '@features/transforms/coloring/ColorPopupCard';
import FieldFocusSelector from '@features/transforms/fields/FieldFocusSelector';

import { cn } from '@shared/lib/utils';

type Props = {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  // A narrow map, such as in the details panel, is too short for full-size buttons.
  isSmall: boolean;
  allowCountryNames: boolean;
  projection: ProjectionControl;
};

type MoveProps = Pick<Props, 'zoomIn' | 'zoomOut' | 'resetView'>;

const MoveTheMapButtons: React.FC<MoveProps> = ({ zoomIn, zoomOut, resetView }) => (
  <div role="group" aria-label="Move the map" className="flex flex-col gap-1">
    <MapControlButton label="Zoom in" onClick={zoomIn} icon={<ZoomInIcon />} />
    <MapControlButton label="Zoom out" onClick={zoomOut} icon={<ZoomOutIcon />} />
    <MapControlButton label="Reset view" onClick={resetView} icon={<Maximize2Icon />} />
  </div>
);

function getColumnClassName(isSmall: boolean) {
  return cn(
    'absolute flex flex-col',
    // Popup triggers skip the button's own press nudge, so every button gets the same press.
    '[&_button]:motion-safe:active:scale-[0.97]',
    MAP_CONTROL_FOCUS_RING,
    // The buttons come from three components, so a small map sizes them all here. `!` beats the
    // button's own default icon size.
    isSmall ? 'top-1 right-1 gap-1.5 [&_button]:size-6! [&_svg]:size-3.5!' : 'top-2 right-2 gap-3',
  );
}

const MapLibreControls: React.FC<Props> = ({
  isSmall,
  allowCountryNames,
  projection,
  ...moveHandlers
}) => {
  return (
    <div className={getColumnClassName(isSmall)} style={{ zIndex: ZIndex.MapZoomControls }}>
      <MoveTheMapButtons {...moveHandlers} />
      <div role="group" aria-label="What the map shows" className="flex flex-col gap-1">
        {isSmall ? (
          <MapOptionsPopover allowCountryNames={allowCountryNames} projection={projection} />
        ) : (
          <>
            <ProjectionPicker projection={projection} />
            <MapViewToggles allowCountryNames={allowCountryNames} />
          </>
        )}
      </div>
      <div role="group" aria-label="What the dots show" className="flex flex-col gap-1">
        <FieldFocusSelector showLabelOnButton={false} />
        <ColorPopupCard showLabelOnButton={false} />
      </div>
    </div>
  );
};

export default MapLibreControls;
