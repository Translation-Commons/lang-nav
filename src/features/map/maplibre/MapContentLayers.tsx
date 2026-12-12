import React from 'react';

import MapDotLayers from '@features/map/maplibre/dots/MapDotLayers';
import type { CountryNameFeatures } from '@features/map/maplibre/labels/getCountryNameFeatures';
import MapCountryNameLayer from '@features/map/maplibre/labels/MapCountryNameLayer';
import type { MapThemeColors } from '@features/map/maplibre/style/useMapThemeColors';
import MapTerritoryLayers from '@features/map/maplibre/territories/MapTerritoryLayers';
import type useMapContent from '@features/map/maplibre/useMapContent';

type Props = {
  colors: MapThemeColors;
  content: ReturnType<typeof useMapContent>;
  minOrder: number;
  pinnedIds: string[];
  pinnedTerritoryIds: string[];
  showBorders: boolean;
  countryNames: CountryNameFeatures | null;
};

const MapContentLayers: React.FC<Props> = ({
  colors,
  content,
  minOrder,
  pinnedIds,
  pinnedTerritoryIds,
  showBorders,
  countryNames,
}) => (
  <>
    {countryNames && <MapCountryNameLayer features={countryNames} colors={colors} />}
    {content.showTerritories && (
      <MapTerritoryLayers
        territoryIds={content.territoryIds}
        fill={content.territoryFill}
        pinnedTerritoryIds={pinnedTerritoryIds}
        outlineColor={colors.text}
        showOutline={showBorders}
      />
    )}
    <MapDotLayers
      dots={content.dots}
      mapUnitPx={content.mapUnitPx}
      minOrder={minOrder}
      pinnedIds={pinnedIds}
      colors={colors}
      showLabels={content.showLabels}
    />
  </>
);

export default MapContentLayers;
