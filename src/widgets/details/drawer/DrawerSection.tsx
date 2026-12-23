import { EntityData } from '@entities/types/EntityTypes';

import DetailsBlock from '../DetailsBlock';

type Props<T extends EntityData> = DetailsBlock<T> & { ent: T };

const DrawerDetailsSection = <T extends EntityData>({ content, title, ent }: Props<T>) => {
  return (
    <section className="overflow-hidden rounded-lg border border-border bg-card/30">
      <h2 className="border-b border-border bg-muted/30 px-3 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {title}
      </h2>
      <dl className="divide-y divide-border">{content(ent)}</dl>
    </section>
  );
};

export default DrawerDetailsSection;
