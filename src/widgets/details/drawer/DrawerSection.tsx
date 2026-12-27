import React from 'react';

import { EntityData } from '@entities/types/EntityTypes';

import { DetailsSectionType } from '../DetailsTypes';

import DrawerField from './DrawerField';

type Props<T extends EntityData> = DetailsSectionType<T> & { ent: T };

const DrawerSection = <T extends EntityData>({ getContent, title, ent, fields }: Props<T>) => {
  const [isExpanded, setIsExpanded] = React.useState(true);

  return (
    <section
      className="overflow-hidden rounded-lg border border-border bg-card/30"
      aria-expanded={isExpanded}
    >
      <h2
        className="border-b border-border bg-muted/30 px-3 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase hover:bg-accent hover:cursor-pointer"
        onClick={() => setIsExpanded((prev) => !prev)}
      >
        {title}
      </h2>
      {isExpanded && getContent && <dl className="divide-y divide-border">{getContent(ent)}</dl>}
      {isExpanded &&
        fields &&
        fields.map((field) => <DrawerField key={field.label} {...field} ent={ent} />)}
    </section>
  );
};

export default DrawerSection;
