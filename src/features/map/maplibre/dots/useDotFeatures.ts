import { useMemo } from 'react';

import DrawableData from '@features/map/DrawableData';
import buildDotFeatures from '@features/map/maplibre/dots/buildDotFeatures';
import usePageParams from '@features/params/usePageParams';
import useScale from '@features/transforms/scales/useScale';

type Options = {
  drawableEntities: DrawableData[];
  getColor: ((ent: DrawableData) => string | undefined) | null;
  // Only the primary colour, so a theme change that keeps it doesn't rebuild the dots.
  outlineColor: string;
  sizeScalar: number;
};

function useDotFeatures({ drawableEntities, getColor, outlineColor, sizeScalar }: Options) {
  const { scaleBy, fieldFocus } = usePageParams();
  const { getScale } = useScale({ ents: drawableEntities, scaleBy });
  return useMemo(
    () =>
      buildDotFeatures(drawableEntities, {
        sizeScalar,
        getScale,
        getColor,
        outlineColor,
        labelField: fieldFocus,
      }),
    [drawableEntities, sizeScalar, getScale, getColor, outlineColor, fieldFocus],
  );
}

export default useDotFeatures;
