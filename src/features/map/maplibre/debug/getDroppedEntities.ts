import DrawableData from '@features/map/DrawableData';
import { getPlacedEntity } from '@features/map/maplibre/getEntityPosition';

import { isTerritoryGroup } from '@entities/territory/TerritoryTypes';
import { EntityData, EntityType } from '@entities/types/EntityTypes';

export type DroppedEntities = { reason: string; ids: string[] };

type Options = {
  entities: EntityData[];
  drawableEntities: DrawableData[];
  entType: EntityType;
  // The iso codes in countries.geojson, once the map has loaded it.
  shapeIds?: Set<string>;
};

// Why entities in the results don't show up on the map, so a missing dot can be explained from
// the console instead of by reading the data files. Entities with no coordinates aren't here: the
// list under the map already names them.
function getDroppedEntities({
  entities,
  drawableEntities,
  entType,
  shapeIds,
}: Options): DroppedEntities[] {
  const drawsTerritories = entType !== EntityType.Language;
  const groups: DroppedEntities[] = [
    {
      reason: 'locale with no territory',
      ids: drawsTerritories
        ? entities
            .filter((ent) => ent.type === EntityType.Locale && ent.territory == null)
            .map((ent) => ent.ID)
        : [],
    },
    {
      reason: 'territory with no country shape',
      ids:
        drawsTerritories && shapeIds ? getTerritoriesWithNoShape(drawableEntities, shapeIds) : [],
    },
  ];
  return groups.filter((group) => group.ids.length > 0);
}

// Territory IDs, not locale IDs, since the shapes are keyed by country code.
function getTerritoriesWithNoShape(drawableEntities: DrawableData[], shapeIds: Set<string>) {
  const territoryIds = drawableEntities.map((ent) => {
    const territory = getPlacedEntity(ent);
    if (territory?.type !== EntityType.Territory) return undefined;
    // Groups such as Africa [002] are never drawn as a shape, so they aren't missing one.
    return isTerritoryGroup(territory.scope) || shapeIds.has(territory.ID)
      ? undefined
      : territory.ID;
  });
  return [...new Set(territoryIds)].filter((id): id is string => id != null);
}

export default getDroppedEntities;
