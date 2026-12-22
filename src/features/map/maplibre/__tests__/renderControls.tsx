import { render } from '@testing-library/react';
import { Mock, vi } from 'vitest';

import MapLibreControls from '@features/map/maplibre/MapLibreControls';
import type { PageParamsContextState } from '@features/params/PageParamsContext';
import { View } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';
import {
  DEFAULT_MAP_SETTINGS,
  MapProjection,
  MapSettings,
} from '@features/params/useStoredMapSettings';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

// Test files that use this must mock @features/params/usePageParams with vi.fn().
export function renderControls({
  isSmall = false,
  allowCountryNames = true,
  mapSettings = {},
  params = {},
  drawnProjection,
  isRobinsonLoading = false,
}: {
  isSmall?: boolean;
  allowCountryNames?: boolean;
  mapSettings?: Partial<MapSettings>;
  params?: Partial<PageParamsContextState>;
  // What the map draws, when it isn't the stored choice; undefined before its first draw.
  drawnProjection?: MapProjection | null;
  isRobinsonLoading?: boolean;
} = {}) {
  const setMapSettings = vi.fn();
  (usePageParams as Mock).mockReturnValue(
    createMockUsePageParams({
      view: View.Map,
      mapSettings: { ...DEFAULT_MAP_SETTINGS, ...mapSettings },
      setMapSettings,
      ...params,
    }),
  );
  const handlers = { zoomIn: vi.fn(), zoomOut: vi.fn(), resetView: vi.fn() };
  const projection = {
    drawn:
      drawnProjection === null
        ? undefined
        : (drawnProjection ?? mapSettings.projection ?? DEFAULT_MAP_SETTINGS.projection),
    isRobinsonLoading,
    choose: vi.fn(),
  };
  const { container } = render(
    <MapLibreControls
      {...handlers}
      isSmall={isSmall}
      allowCountryNames={allowCountryNames}
      projection={projection}
    />,
  );
  return {
    handlers,
    setMapSettings,
    chooseProjection: projection.choose,
    column: container.firstElementChild as HTMLElement,
  };
}

export function getButtonNames(element: HTMLElement) {
  return [...element.querySelectorAll('button')].map((button) => button.getAttribute('aria-label'));
}
