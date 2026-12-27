import { EntityData } from '@entities/types/EntityTypes';

export type DetailsFieldType<T extends EntityData> = {
  label: string;
  description?: React.ReactNode;

  getHasData?: (ent: T) => boolean;
  getContent: (ent: T) => React.ReactNode;
  getExpandedContent?: (ent: T) => React.ReactNode;
  getActions?: (ent: T) => React.ReactNode;
  getExport?: (ent: T) => string; // Will use getContent if not passed in

  showStubWithoutData?: boolean;
};

export type DetailsSectionType<T extends EntityData> = {
  title: string;
  getContent?: (ent: T) => React.ReactNode;
  fields?: DetailsFieldType<T>[];

  startCollapsed?: boolean;
  isCollapsible?: boolean;
};
