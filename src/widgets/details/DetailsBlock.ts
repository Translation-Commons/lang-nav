import { EntityData } from '@entities/types/EntityTypes';

type DetailsBlock<T extends EntityData> = {
  title: string;
  content: (ent: T) => React.ReactNode;

  startCollapsed?: boolean;
  isCollapsible?: boolean;
};

export default DetailsBlock;
