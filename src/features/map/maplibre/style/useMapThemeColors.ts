import { useEffect, useState } from 'react';

import { resolveCssColor } from '@features/map/maplibre/style/resolveCssColor';
import usePageParams from '@features/params/usePageParams';

export type MapThemeColors = {
  ocean: string;
  land: string;
  border: string;
  primary: string;
  secondary: string;
  text: string;
  card: string;
};

function readThemeColors(): MapThemeColors {
  const background = resolveCssColor('var(--color-background)');
  return {
    ocean: background,
    land: resolveCssColor('var(--color-map-land)'),
    border: background,
    primary: resolveCssColor('var(--color-primary)'),
    secondary: resolveCssColor('var(--color-secondary)'),
    text: resolveCssColor('var(--color-foreground)'),
    card: resolveCssColor('var(--color-card)'),
  };
}

function useMapThemeColors(): MapThemeColors {
  const { pageBrightness } = usePageParams().brightness;
  const [colors, setColors] = useState(readThemeColors);

  useEffect(() => {
    // The theme class on <html> is swapped by an effect higher up the tree, which runs after
    // this one, so wait a frame before reading the new colours.
    const frame = requestAnimationFrame(() => {
      const next = readThemeColors();
      // A new object restyles the whole map, so keep the old one if nothing changed.
      setColors((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next));
    });
    return () => cancelAnimationFrame(frame);
  }, [pageBrightness]);

  return colors;
}

export default useMapThemeColors;
