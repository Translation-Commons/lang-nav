import { useMemo } from 'react';

import { useDataContext } from '@features/data/context/useDataContext';
import getCountryNameFeatures from '@features/map/maplibre/labels/getCountryNameFeatures';
import useCountryNamesToggle from '@features/map/maplibre/labels/useCountryNamesToggle';

function useCountryNameFeatures(allowCountryNames: boolean) {
  const { isShown } = useCountryNamesToggle(allowCountryNames);
  // Coordinates are added to the same territory objects once supplemental data loads, so the
  // loading stage is what says to place the names again.
  const { territories, loadingStage } = useDataContext();
  return useMemo(
    () => (isShown ? getCountryNameFeatures(territories) : null),
    [isShown, territories, loadingStage],
  );
}

export default useCountryNameFeatures;
