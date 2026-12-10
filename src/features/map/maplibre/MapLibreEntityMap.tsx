import React, { lazy, Suspense } from 'react';

import PinnedMiniCardList from '@widgets/cardlists/PinnedMiniCardList';

import MapErrorBoundary from '@features/map/maplibre/MapErrorBoundary';
import MapLibreControls from '@features/map/maplibre/MapLibreControls';
import useEntityMapModel from '@features/map/maplibre/useEntityMapModel';
import type { MapName } from '@features/map/maplibre/useMapErrors';
import useMapInteraction from '@features/map/maplibre/useMapInteraction';
import usePageParams from '@features/params/usePageParams';
import ColorBar from '@features/transforms/coloring/ColorBar';
import Field from '@features/transforms/fields/Field';

import { EntityData } from '@entities/types/EntityTypes';

// MapLibre is large, so it only downloads once a map is shown.
const MapCanvas = lazy(() => import('@features/map/maplibre/MapCanvas'));
// A details-panel map is about 350px wide, too short for full-size controls.
const SMALL_MAP_WIDTH_PX = 500;

type Props = {
  entities: EntityData[];
  maxWidth?: number;
  allowSidebar?: boolean;
  allowColorBar?: boolean;
  // Which map the [map] console lines are about.
  mapName?: MapName;
};

const MapLibreEntityMap: React.FC<Props> = ({
  entities,
  maxWidth = 2000,
  allowSidebar = false,
  allowColorBar = true,
  mapName = 'details',
}) => {
  const { colorBy, showMapBorders } = usePageParams();
  const {
    drawableEntities,
    coloringFunctions,
    colors,
    container,
    camera,
    content,
    minOrder,
    onLoad,
  } = useEntityMapModel(entities, maxWidth, mapName);
  const interaction = useMapInteraction({ content, drawableEntities, allowSidebar });

  return (
    <div ref={container.ref} className="EntityMap relative w-full" style={{ maxWidth }}>
      <div className="flex w-full flex-col">
        <div className="MapZoomContainer relative aspect-[1.979] w-full overflow-hidden">
          <MapErrorBoundary>
            <MapLibreControls {...camera.buttons} isSmall={container.width < SMALL_MAP_WIDTH_PX} />
            <Suspense>
              <MapCanvas
                mapName={mapName}
                colors={colors}
                content={content}
                minOrder={minOrder}
                showBorders={showMapBorders}
                onLoad={onLoad}
                {...interaction}
              />
            </Suspense>
          </MapErrorBoundary>
        </div>
        {colorBy !== Field.None && allowColorBar && (
          <ColorBar coloringFunctions={coloringFunctions} />
        )}
        {allowSidebar && <PinnedMiniCardList />}
      </div>
    </div>
  );
};

export default MapLibreEntityMap;
