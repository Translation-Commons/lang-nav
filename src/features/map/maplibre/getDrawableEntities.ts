import DrawableData from '@features/map/DrawableData';

import type { LanguageData } from '@entities/language/LanguageTypes';
import { getEntityLocales } from '@entities/lib/getEntityRelatedTerritories';
import type { LocaleData } from '@entities/locale/LocaleTypes';
import type { TerritoryData } from '@entities/territory/TerritoryTypes';
import { EntityData, EntityType } from '@entities/types/EntityTypes';

import { uniqueBy } from '@shared/lib/setUtils';

// Same rules as the old map's EntityMap, so both maps show the same things.
function getDrawableEntities(sortedEntities: EntityData[], entType: EntityType): DrawableData[] {
  if (entType === EntityType.Language) {
    return sortedEntities.filter((ent) => ent.type === EntityType.Language) as LanguageData[];
  }

  if (entType === EntityType.Locale) {
    return uniqueBy(
      sortedEntities.filter(
        (ent) => ent.type === EntityType.Locale && ent.territory != null,
      ) as LocaleData[],
      (locale) => locale.territory?.ID || '',
    );
  }

  return uniqueBy(
    sortedEntities
      .flatMap((ent) => {
        if (ent.type === EntityType.Territory || ent.type === EntityType.Locale) return ent;
        if (ent.type === EntityType.Census) return ent.territory;
        if (ent.type === EntityType.WritingSystem)
          return getEntityLocales(ent).map((locale) => locale.territory);
        return undefined;
      })
      .filter((ent): ent is TerritoryData | LocaleData => ent !== undefined),
    (ent) => ent.ID,
  );
}

export default getDrawableEntities;
