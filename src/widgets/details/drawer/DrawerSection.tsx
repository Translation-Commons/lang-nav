import { EntityData } from '@entities/types/EntityTypes';

import { DetailsSectionType } from '../DetailsTypes';

import DrawerField from './DrawerField';

type Props<T extends EntityData> = DetailsSectionType<T> & { ent: T };

const DrawerSection = <T extends EntityData>({ getContent, title, ent, fields }: Props<T>) => {
  return (
    <section className="overflow-hidden rounded-lg border border-border bg-card/30">
      <h2 className="border-b border-border bg-muted/30 px-3 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {title}
      </h2>
      {getContent && <dl className="divide-y divide-border">{getContent(ent)}</dl>}
      {fields && fields.map((field) => <DrawerField key={field.label} {...field} ent={ent} />)}
    </section>
  );
};

export default DrawerSection;
