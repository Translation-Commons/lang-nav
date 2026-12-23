import { EntityData } from '@entities/types/EntityTypes';

export type DetailsFieldType<T extends EntityData> = {
  label: string;
  description?: React.ReactNode;

  getContent: (ent: T) => React.ReactNode;
  getExpandedContent?: (ent: T) => React.ReactNode;
  getActions?: (ent: T) => React.ReactNode;
  getHasData?: (ent: T) => boolean;

  showStubWithoutData?: boolean;
};

export type DetailsSectionType<T extends EntityData> = {
  title: string;
  getContent?: (ent: T) => React.ReactNode;
  fields?: DetailsFieldType<T>[];

  startCollapsed?: boolean;
  isCollapsible?: boolean;
};
