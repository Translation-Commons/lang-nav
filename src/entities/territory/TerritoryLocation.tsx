import React from 'react';

import DetailsField from '@widgets/details/ui/DetailsField';
import DetailsSection from '@widgets/details/ui/DetailsSection';

import MapContainer from '@features/map/MapContainer';
import EntityMap from '@features/map/maplibre/MapLibreEntityMap';
import LocalParamsProvider from '@features/params/LocalParamsProvider';

import { EntityType } from '@entities/types/EntityTypes';

import Deemphasized from '@shared/ui/Deemphasized';
import LinkButton from '@shared/ui/LinkButton';

import { getTerritoryScopeLabel } from '@strings/TerritoryScopeStrings';

import getTerritoryDescendants from './getTerritoryDescendants';
import { TerritoryData, TerritoryScope } from './TerritoryTypes';

const TerritoryLocation: React.FC<{ territory: TerritoryData }> = ({ territory }) => {
  return (
    <DetailsSection title="Location">
      <DetailsField title="Center">
        {territory.latitude && territory.longitude ? (
          <>
            {territory.latitude.toFixed(4)}°, {territory.longitude.toFixed(4)}°
          </>
        ) : (
          <Deemphasized>No coordinate data available.</Deemphasized>
        )}
      </DetailsField>

      <DetailsField title="Map">Showing {getMapLabel(territory)}</DetailsField>
      <LocalParamsProvider overrides={{ limit: -1, entType: EntityType.Territory }}>
        <MapContainer>
          <EntityMap
            entities={[
              territory,
              ...getTerritoryDescendants(territory, territory.scope === TerritoryScope.Country),
            ]}
          />
        </MapContainer>
      </LocalParamsProvider>
    </DetailsSection>
  );
};

function getMapLabel(territory: TerritoryData): React.ReactNode {
  switch (territory.scope) {
    case TerritoryScope.Country:
      if (territory.dependentTerritories && territory.dependentTerritories.length > 0) {
        return 'this country and its dependent territories';
      }
      return 'this country';
    case TerritoryScope.Dependency:
      return 'this territory';
    case TerritoryScope.Continent:
    case TerritoryScope.Region:
    case TerritoryScope.Subcontinent:
      return (
        <>
          all of the territories in this {getTerritoryScopeLabel(territory.scope).toLowerCase()}{' '}
          (according to
          <LinkButton href="https://unstats.un.org/unsd/methodology/m49/">
            the UN methodology
          </LinkButton>
          ).
        </>
      );
    case TerritoryScope.World:
      return 'the world';
    default:
      return 'territory';
  }
}

export default TerritoryLocation;
