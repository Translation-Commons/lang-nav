import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { EllipseIcon, GlobeIcon, MapIcon } from 'lucide-react';
import React from 'react';

import usePageParams from '@features/params/usePageParams';
import { MAP_PROJECTIONS, MapProjection } from '@features/params/useStoredMapSettings';

import { cn } from '@shared/lib/utils';
import { Badge } from '@shared/ui/badge';
import { Spinner } from '@shared/ui/spinner';

export const PROJECTION_NAMES: Record<MapProjection, string> = {
  flat: 'Flat',
  robinson: 'Robinson',
  globe: 'Globe',
};

export const PROJECTION_ICONS: Record<MapProjection, React.ReactNode> = {
  flat: <MapIcon />,
  robinson: <EllipseIcon />,
  globe: <GlobeIcon />,
};

export type ProjectionControl = {
  drawn: MapProjection | undefined;
  // Robinson is chosen, but its code is still downloading.
  isRobinsonLoading: boolean;
  choose: (projection: MapProjection) => void;
};

// The projection drawn, so a Robinson that couldn't load shows as flat. Before the map first draws
// there's nothing drawn yet, so it shows the choice.
export function useShownProjection(drawn: MapProjection | undefined): MapProjection {
  const { mapSettings } = usePageParams();
  return drawn ?? mapSettings.projection;
}

// The radios are spans, not buttons, so the column's focus ring doesn't reach them.
const RADIO_CLASS_NAME = cn(
  'flex h-7 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm font-medium outline-none select-none',
  'hover:bg-muted data-checked:bg-primary data-checked:text-primary-foreground',
  'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
  '[&_svg]:size-4 [&_svg]:shrink-0',
);

// The spinner is hidden from screen readers, since the badge already says it's loading.
const RobinsonLabel: React.FC<{ isLoading: boolean }> = ({ isLoading }) => (
  <>
    {isLoading ? (
      <Spinner aria-hidden="true" className="motion-reduce:animate-none" />
    ) : (
      PROJECTION_ICONS.robinson
    )}
    {PROJECTION_NAMES.robinson}{' '}
    <Badge variant="secondary">{isLoading ? 'Loading...' : 'Experimental'}</Badge>
  </>
);

type Props = { shown: MapProjection; projection: ProjectionControl };

// While Robinson loads the map still draws the old projection, but the radio follows the choice.
const ProjectionChoices: React.FC<Props> = ({
  shown,
  projection: { isRobinsonLoading, choose },
}) => (
  <RadioGroup
    aria-label="Projection"
    aria-busy={isRobinsonLoading || undefined}
    value={isRobinsonLoading ? 'robinson' : shown}
    onValueChange={(value) => choose(value as MapProjection)}
    className="flex flex-col gap-1"
  >
    {MAP_PROJECTIONS.map((projection) => (
      <Radio.Root key={projection} value={projection} className={RADIO_CLASS_NAME}>
        {projection === 'robinson' ? (
          <RobinsonLabel isLoading={isRobinsonLoading} />
        ) : (
          <>
            {PROJECTION_ICONS[projection]}
            {PROJECTION_NAMES[projection]}
          </>
        )}
      </Radio.Root>
    ))}
  </RadioGroup>
);

export default ProjectionChoices;
