import React, { lazy, Suspense } from 'react';

import PinnedMiniCardList from '@widgets/cardlists/PinnedMiniCardList';

import useCountryNameFeatures from '@features/map/maplibre/labels/useCountryNameFeatures';
import MapErrorBoundary from '@features/map/maplibre/MapErrorBoundary';
import MapLibreControls from '@features/map/maplibre/MapLibreControls';
import useEntityMapModel from '@features/map/maplibre/useEntityMapModel';
import type { MapName } from '@features/map/maplibre/useMapErrors';
import useMapInteraction from '@features/map/maplibre/useMapInteraction';
import usePageParams from '@features/params/usePageParams';
import ColorBar from '@features/transforms/coloring/ColorBar';
import Field from '@features/transforms/fields/Field';

import { EntityData } from '@entities/types/EntityTypes';

import { cn } from '@shared/lib/utils';

// MapLibre is large, so it only downloads once a map is shown.
const MapCanvas = lazy(() => import('@features/map/maplibre/MapCanvas'));
// A details-panel map is about 350px wide, too short for full-size controls.
const SMALL_MAP_WIDTH_PX = 500;

type Props = {
  entities: EntityData[];
  maxWidth?: number;
  allowSidebar?: boolean;
  allowColorBar?: boolean;
  // Only the main map names countries; a details-panel map is too small for them.
  allowCountryNames?: boolean;
  // Which map the [map] console lines are about.
  mapName?: MapName;
};

const MapLibreEntityMap: React.FC<Props> = ({
  entities,
  maxWidth = 2000,
  allowSidebar = false,
  allowColorBar = true,
  allowCountryNames = false,
  mapName = 'details',
}) => {
  const { colorBy, mapSettings } = usePageParams();
  const {
    drawableEntities,
    coloringFunctions,
    colors,
    container,
    camera,
    content,
    minOrder,
    projection,
    onLoad,
  } = useEntityMapModel(entities, maxWidth, mapName);
  const interaction = useMapInteraction({ content, drawableEntities, allowSidebar });
  const countryNames = useCountryNameFeatures(allowCountryNames);

  return (
    <div ref={container.ref} className="EntityMap relative w-full" style={{ maxWidth }}>
      <div className="flex w-full flex-col">
        <div
          className={cn(
            'MapZoomContainer relative aspect-[1.979] w-full overflow-hidden',
            // MapLibre leaves the space around the globe and Robinson's world clear, and the sea is
            // the page colour, so this tint is what shows their edge.
            (projection.drawn === 'globe' || projection.drawn === 'robinson') && 'bg-accent',
          )}
        >
          <MapErrorBoundary>
            <MapLibreControls
              {...camera.buttons}
              isSmall={container.width < SMALL_MAP_WIDTH_PX}
              allowCountryNames={allowCountryNames}
              projection={projection}
            />
            <Suspense>
              {projection.drawn && (
                <MapCanvas
                  mapName={mapName}
                  colors={colors}
                  content={content}
                  minOrder={minOrder}
                  showBorders={mapSettings.showBorders}
                  projection={projection.drawn}
                  onRobinsonFailed={projection.onRobinsonFailed}
                  countryNames={countryNames}
                  onLoad={onLoad}
                  {...interaction}
                />
              )}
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
