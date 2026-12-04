import type { ExpressionSpecification } from 'maplibre-gl';

import DrawableData from '@features/map/DrawableData';
import { resolveCssColor } from '@features/map/maplibre/style/resolveCssColor';

type FillOptions = {
  territoryIds: string[];
  entitiesByTerritory: Record<string, DrawableData[]>;
  getColor: ((ent: DrawableData) => string | undefined) | null;
  colors: { primary: string; secondary: string; noData: string };
};

export type TerritoryFill = {
  color: ExpressionSpecification | string;
  opacity: ExpressionSpecification | number;
};

// Countries in the results take their entity's colour, or the primary colour when the map isn't
// colouring; the rest take the no-data colour, slightly faded.
function getTerritoryFill({
  territoryIds,
  entitiesByTerritory,
  getColor,
  colors,
}: FillOptions): TerritoryFill {
  const colorCases: string[] = [];
  const shownIds: string[] = [];
  territoryIds.forEach((territoryId) => {
    const ent = entitiesByTerritory[territoryId]?.[0];
    if (!ent) return;
    shownIds.push(territoryId);
    const color = getColor ? getColor(ent) : colors.primary;
    colorCases.push(territoryId, color ? resolveCssColor(color) : colors.secondary);
  });

  if (shownIds.length === 0) return { color: colors.noData, opacity: 0.8 };
  return {
    // MapLibre's types can't express a match with a variable number of cases.
    color: [
      'match',
      ['get', 'iso'],
      ...colorCases,
      colors.noData,
    ] as unknown as ExpressionSpecification,
    opacity: ['match', ['get', 'iso'], shownIds, 1, 0.8],
  };
}

export default getTerritoryFill;
