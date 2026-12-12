import { render } from '@testing-library/react';
import { Mock, vi } from 'vitest';

import MapLibreControls from '@features/map/maplibre/MapLibreControls';
import type { PageParamsContextState } from '@features/params/PageParamsContext';
import { View } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

// Test files that use this must mock @features/params/usePageParams with vi.fn().
export function renderControls({
  isSmall = false,
  allowCountryNames = true,
  params = {},
}: {
  isSmall?: boolean;
  allowCountryNames?: boolean;
  params?: Partial<PageParamsContextState>;
} = {}) {
  const setters = {
    setShowMapBorders: vi.fn(),
    setShowMapAsGlobe: vi.fn(),
    setShowMapCountryNames: vi.fn(),
  };
  (usePageParams as Mock).mockReturnValue(
    createMockUsePageParams({ view: View.Map, ...setters, ...params }),
  );
  const handlers = { zoomIn: vi.fn(), zoomOut: vi.fn(), resetView: vi.fn() };
  const { container } = render(
    <MapLibreControls {...handlers} isSmall={isSmall} allowCountryNames={allowCountryNames} />,
  );
  return { handlers, setters, column: container.firstElementChild as HTMLElement };
}

export function getButtonNames(element: HTMLElement) {
  return [...element.querySelectorAll('button')].map((button) => button.getAttribute('aria-label'));
}
