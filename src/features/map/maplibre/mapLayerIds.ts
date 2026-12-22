// Kept apart from the layer components so code outside the lazily loaded map can use them
// without pulling MapLibre into the main bundle.
export const COUNTRIES_SOURCE_ID = 'countries';
export const WORLD_SOURCE_ID = 'world';
export const WORLD_LAYER_ID = 'world';
export const LAND_LAYER_ID = 'land';
export const BORDERS_LAYER_ID = 'borders';
// An empty layer marking where the page's own layers go, above the base map.
export const OVERLAYS_START_LAYER_ID = 'overlays-start';
export const TERRITORIES_LAYER_ID = 'territories';
export const TERRITORY_HIGHLIGHT_LAYER_ID = 'territory-highlight';
export const DOTS_SOURCE_ID = 'dots';
export const DOTS_LAYER_ID = 'dots';
export const DOT_LABELS_LAYER_ID = 'dot-labels';
export const COUNTRY_NAMES_SOURCE_ID = 'country-names';
export const COUNTRY_NAMES_LAYER_ID = 'country-names';
