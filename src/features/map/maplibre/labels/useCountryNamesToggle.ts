import usePageParams from '@features/params/usePageParams';
import Field from '@features/transforms/fields/Field';

import { EntityType } from '@entities/types/EntityTypes';

export type CountryNamesToggle = { isAvailable: boolean; isShown: boolean; toggle: () => void };

function useCountryNamesToggle(isAllowedOnThisMap: boolean): CountryNamesToggle {
  const { entType, fieldFocus, mapSettings, setMapSettings } = usePageParams();
  // On a map of territories labelled by name, the dots already carry these names.
  const isAvailable =
    isAllowedOnThisMap && !(entType === EntityType.Territory && fieldFocus === Field.Name);

  return {
    isAvailable,
    isShown: isAvailable && mapSettings.showCountryNames,
    toggle: () => setMapSettings({ showCountryNames: !mapSettings.showCountryNames }),
  };
}

export default useCountryNamesToggle;
