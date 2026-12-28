// MapLibre hands GeoJSON to its workers with the projection as a string, which the worker
// handler turns back into a converter. Not a PROJ string: the old map's table interpolates
// linearly, where PROJ's Robinson uses a spline, so proj4 would place things slightly apart.
const PREFIX = 'robinson-table lon_0=';
const DEFINITION_PATTERN = new RegExp(`^${PREFIX}(-?\\d+(?:\\.\\d+)?)$`);

// Kept here, apart from the MapLibre calls, so a map can name the projection without loading them.
export const ROBINSON_PROJECTION_NAME = 'custom:robinson';

export function getRobinsonDefinition(centralLongitude: number): string {
  return `${PREFIX}${centralLongitude}`;
}

export function parseRobinsonDefinition(definition: string): number | undefined {
  const match = DEFINITION_PATTERN.exec(definition);
  return match ? Number(match[1]) : undefined;
}
