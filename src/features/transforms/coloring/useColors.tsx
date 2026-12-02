import { useCallback, useMemo } from 'react';

import { useDataVizParams } from '@features/params/DataVizParamsProvider';
import usePageParams from '@features/params/usePageParams';

import { EntityData } from '@entities/types/EntityTypes';

import Field from '../fields/Field';
import getField from '../fields/getField';
import { Axis } from '../scales/AxisScale';
import useNormalizedValues, { NormalizingFunctions } from '../useNormalizedValues';

import { getColorGradientFunction } from './getColorGradientFunction';

type Props = { ents: EntityData[]; colorBy?: Field };

export type ColoringFunctions = NormalizingFunctions & {
  colorBy: Field;
  getColor: (ent: EntityData) => string | undefined;
};

const useColors = ({ ents, colorBy: colorByInput }: Props): ColoringFunctions => {
  const { colorBy: colorByParam, colorGradient } = usePageParams();
  const { scale } = useDataVizParams();
  const colorBy = colorByInput ?? colorByParam ?? Field.None;
  const normalizingFunctions = useNormalizedValues({
    ents,
    field: colorBy,
    scale: scale?.[Axis.Color],
  });

  const applyColorGradient = useMemo(
    () => getColorGradientFunction(colorGradient),
    [colorGradient],
  );
  const { getNormalizedValue } = normalizingFunctions;

  const getColor = useCallback(
    (ent: EntityData): string | undefined => {
      const value = getField(ent, colorBy);
      if (value == null) return undefined; // Will be off the color scale, usually gray

      const num = getNormalizedValue(value);
      if (num == null) return undefined; // have customers handle undefined, eg. gray or transparent
      return applyColorGradient(num);
    },
    [getNormalizedValue, applyColorGradient, colorBy],
  );

  return useMemo(
    () => ({ ...normalizingFunctions, colorBy, getColor }),
    [normalizingFunctions, colorBy, getColor],
  );
};

export default useColors;
