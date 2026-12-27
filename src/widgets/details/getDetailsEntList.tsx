import HoverableEntityName from '@features/layers/hovercard/HoverableEntityName';
import { sortByPopulation } from '@features/transforms/sorting/sort';

import { EntityData } from '@entities/types/EntityTypes';
import { EntityNameLabelSource, getEntityLabel } from '@entities/ui/EntityName';

import CommaSeparated from '@shared/ui/CommaSeparated';

import { DetailsFieldType } from './DetailsTypes';

function getDetailsEntList<T extends EntityData, C extends EntityData>(
  spec: Pick<DetailsFieldType<T>, 'label' | 'description'>,
  getEnts: (ent: T) => C[] | C | undefined,
  labelSource: EntityNameLabelSource = 'name',
): DetailsFieldType<T> {
  const getSortedEnts = (ent: T) => {
    const ents = getEnts(ent);
    if (!ents) return [];
    if (Array.isArray(ents)) return ents.slice().sort(sortByPopulation);
    return [ents];
  };

  return {
    getHasData: (ent) => getSortedEnts(ent).length > 0,
    getContent: (ent) => {
      const ents = getSortedEnts(ent);
      return (
        <>
          <HoverableEntityName ent={ents[0]} labelSource={labelSource} />
          {ents.length > 1 && `, +${ents.length - 1}`}
        </>
      );
    },
    getExpandedContent: (ent) => (
      <CommaSeparated limit={6}>
        {getSortedEnts(ent).map((e) => (
          <HoverableEntityName ent={e} key={e.ID} labelSource={labelSource} />
        ))}
      </CommaSeparated>
    ),
    getExport: (ent) =>
      getSortedEnts(ent)
        .map((e) => getEntityLabel(e, labelSource))
        .join(','),
    ...spec,
  };
}

export default getDetailsEntList;
