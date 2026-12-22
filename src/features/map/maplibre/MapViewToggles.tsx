import { CaseSensitiveIcon, LayersIcon, SquareDashedIcon } from 'lucide-react';
import React from 'react';

import useCountryNamesToggle from '@features/map/maplibre/labels/useCountryNamesToggle';
import MapControlButton, { MAP_CONTROL_FOCUS_RING } from '@features/map/maplibre/MapControlButton';
import ProjectionChoices, {
  ProjectionControl,
  useShownProjection,
} from '@features/map/maplibre/ProjectionChoices';
import usePageParams from '@features/params/usePageParams';

import { cn } from '@shared/lib/utils';
import { Button } from '@shared/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@shared/ui/popover';

type MapViewToggle = { label: string; isOn: boolean; onToggle: () => void; icon: React.ReactNode };

type Props = { allowCountryNames: boolean };

function useMapViewToggles(allowCountryNames: boolean): MapViewToggle[] {
  const { mapSettings, setMapSettings } = usePageParams();
  const countryNames = useCountryNamesToggle(allowCountryNames);
  return [
    {
      label: 'Country borders',
      isOn: mapSettings.showBorders,
      onToggle: () => setMapSettings({ showBorders: !mapSettings.showBorders }),
      icon: <SquareDashedIcon />,
    },
    ...(countryNames.isAvailable
      ? [
          {
            label: 'Country names',
            isOn: countryNames.isShown,
            onToggle: countryNames.toggle,
            icon: <CaseSensitiveIcon />,
          },
        ]
      : []),
  ];
}

export const MapViewToggles: React.FC<Props> = ({ allowCountryNames }) => {
  const toggles = useMapViewToggles(allowCountryNames);
  return toggles.map(({ label, isOn, onToggle, icon }) => (
    <MapControlButton key={label} label={label} isOn={isOn} onClick={onToggle} icon={icon} />
  ));
};

type PopoverProps = Props & { projection: ProjectionControl };

const MapToggleList: React.FC<{ toggles: MapViewToggle[] }> = ({ toggles }) => (
  <div className="flex flex-col gap-1 border-l pl-1">
    {toggles.map(({ label, isOn, onToggle, icon }) => (
      <Button
        key={label}
        aria-pressed={isOn}
        className="justify-start"
        variant={isOn ? 'default' : 'ghost'}
        onClick={onToggle}
      >
        {icon}
        {label}
      </Button>
    ))}
  </div>
);

// A small map has no room for every toggle in its column, so they open from one button instead,
// with their names written out. The projections sit beside the toggles, as a column of both is
// taller than the map.
export const MapOptionsPopover: React.FC<PopoverProps> = ({ allowCountryNames, projection }) => {
  const toggles = useMapViewToggles(allowCountryNames);
  const shown = useShownProjection(projection.drawn);
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            aria-label="Map options"
            title="Map options"
            size="icon-lg"
            // Folded away, the toggles would otherwise give no sign that one of them is on.
            variant={shown !== 'flat' || toggles.some(({ isOn }) => isOn) ? 'default' : 'secondary'}
          >
            <LayersIcon />
          </Button>
        }
      />
      <PopoverContent
        side="left"
        aria-label="Map options"
        className={cn('w-auto flex-row gap-1 p-1', MAP_CONTROL_FOCUS_RING)}
      >
        <ProjectionChoices shown={shown} projection={projection} />
        <MapToggleList toggles={toggles} />
      </PopoverContent>
    </Popover>
  );
};
