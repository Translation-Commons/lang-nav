import type { ExpressionSpecification } from 'maplibre-gl';
import React from 'react';
import { Layer } from 'react-map-gl/maplibre';

import {
  BORDERS_LAYER_ID,
  COUNTRIES_SOURCE_ID,
  OVERLAYS_START_LAYER_ID,
  TERRITORIES_LAYER_ID,
  TERRITORY_HIGHLIGHT_LAYER_ID,
} from '@features/map/maplibre/mapLayerIds';
import type { TerritoryFill } from '@features/map/maplibre/territories/getTerritoryFill';

type Props = {
  territoryIds: string[];
  fill: TerritoryFill;
  pinnedTerritoryIds: string[];
  outlineColor: string;
  // With borders off, an outline would be the only border on the map, so there's none on hover
  // either.
  showOutline: boolean;
};

// Hovered and pinned countries are outlined in the text colour, which stands out against any
// fill colour.
const MapTerritoryLayers: React.FC<Props> = ({
  territoryIds,
  fill,
  pinnedTerritoryIds,
  outlineColor,
  showOutline,
}) => {
  const isOurTerritory: ExpressionSpecification = ['in', ['get', 'iso'], ['literal', territoryIds]];
  const isHighlighted: ExpressionSpecification = [
    'any',
    ['boolean', ['feature-state', 'hover'], false],
    ['in', ['get', 'iso'], ['literal', pinnedTerritoryIds]],
  ];

  return (
    <>
      <Layer
        id={TERRITORIES_LAYER_ID}
        type="fill"
        source={COUNTRIES_SOURCE_ID}
        beforeId={BORDERS_LAYER_ID}
        filter={isOurTerritory}
        paint={{ 'fill-color': fill.color, 'fill-opacity': fill.opacity }}
      />
      {showOutline && (
        <Layer
          id={TERRITORY_HIGHLIGHT_LAYER_ID}
          type="line"
          source={COUNTRIES_SOURCE_ID}
          beforeId={OVERLAYS_START_LAYER_ID}
          filter={isOurTerritory}
          paint={{ 'line-color': outlineColor, 'line-width': ['case', isHighlighted, 2, 0] }}
        />
      )}
    </>
  );
};

export default MapTerritoryLayers;
