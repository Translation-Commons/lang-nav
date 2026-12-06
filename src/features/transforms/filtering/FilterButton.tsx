import { ChevronDownIcon, XIcon } from 'lucide-react';

import usePageParams from '@features/params/usePageParams';

import { LanguageScope } from '@entities/language/LanguageTypes';
import LanguageUse from '@entities/language/usage/LanguageUse';
import {
  getEndangermentLabel,
  getLanguageISOStatusLabel,
} from '@entities/language/vitality/VitalityStrings';
import { LanguageISOStatus, UNESCOEndangerment } from '@entities/language/vitality/VitalityTypes';
import { LanguageModality } from '@entities/language/writing/LanguageModality';
import { TerritoryScope } from '@entities/territory/TerritoryTypes';
import { CLDRCoverageLevel } from '@entities/types/CLDRTypes';
import { getCoverageLevelName } from '@entities/ui/CLDRCoverageLevels';

import enforceExhaustiveSwitch from '@shared/lib/enforceExhaustiveness';
import { Button } from '@shared/ui/button';
import EnumDropdownMultiSelect from '@shared/ui/EnumDropdownMultiselect';
import { Popover, PopoverContent, PopoverTrigger } from '@shared/ui/popover';

import { getModalityLabel } from '@strings/LanguageModalityStrings';
import { getLanguageScopeLabel } from '@strings/LanguageScopeStrings';
import { getLanguageUseLabel } from '@strings/LanguageUseStrings';
import { getTerritoryScopeLabel } from '@strings/TerritoryScopeStrings';

import Field from '../fields/Field';
import { FilterField } from '../fields/FieldApplicability';

import { useFilterLabels } from './FilterLabels';
import isFilterActive from './isFilterActive';
import FilterSelector from './selectors/FilterSelector';
import LanguageStandardSelector from './selectors/LanguageStandardSelector';
import useRemoveFilter from './useRemoveFilter';

type Props = {
  field: FilterField;
};

/**
 * Show buttons to control files, for example:
 *
 * [Extinct v]
 * [Macrolanguage, Language, or Dialect v]
 * [In United States x]
 * [Name matches "n" x]
 */
function FilterButton({ field }: Props) {
  const {
    modalityFilter,
    endangermentFilter,
    languageScopes,
    languageUses,
    updatePageParams,
    isoStatus,
    territoryScopes,
    cldrCoverage,
  } = usePageParams();

  switch (field) {
    case Field.Modality:
      return (
        <EnumDropdownMultiSelect<LanguageModality>
          value={modalityFilter}
          onChange={(newValue: LanguageModality[]) =>
            updatePageParams({ modalityFilter: newValue })
          }
          getLabel={(v) => getModalityLabel(v) ?? ''}
          options={Object.values(LanguageModality).filter((s) => typeof s === 'number')}
          noneSelectedLabel="Any language use or unknown"
          allSelectedLabel="Any defined language use"
          limitWidth={false}
        />
      );
    case Field.LanguageUse:
      return (
        <EnumDropdownMultiSelect<LanguageUse>
          value={languageUses}
          onChange={(newValue: LanguageUse[]) => updatePageParams({ languageUses: newValue })}
          getLabel={(v) => getLanguageUseLabel(v) ?? ''}
          options={Object.values(LanguageUse).filter((s) => typeof s === 'number')}
          noneSelectedLabel="Any language use or unknown"
          allSelectedLabel="Any defined language use"
          limitWidth={false}
        />
      );
    case Field.LanguageScope:
      return (
        <EnumDropdownMultiSelect<LanguageScope>
          value={languageScopes}
          onChange={(newValue: LanguageScope[]) => updatePageParams({ languageScopes: newValue })}
          getLabel={getLanguageScopeLabel}
          options={Object.values(LanguageScope).filter((s) => typeof s === 'number')}
          noneSelectedLabel="Any language, language family, or dialect"
          allSelectedLabel="Any language, language family, or dialect"
          limitWidth={false}
        />
      );
    case Field.ISOStatus:
      return (
        <EnumDropdownMultiSelect<LanguageISOStatus>
          value={isoStatus}
          onChange={(newValue: LanguageISOStatus[]) => updatePageParams({ isoStatus: newValue })}
          getLabel={getLanguageISOStatusLabel}
          options={Object.values(LanguageISOStatus).filter((s) => typeof s === 'number')}
          noneSelectedLabel="Any ISO status"
          allSelectedLabel="Any ISO status"
          limitWidth={false}
        />
      );
    case Field.Endangerment:
      return (
        <EnumDropdownMultiSelect<UNESCOEndangerment>
          value={endangermentFilter}
          onChange={(newValue: UNESCOEndangerment[]) =>
            updatePageParams({ endangermentFilter: newValue })
          }
          getLabel={getEndangermentLabel}
          options={Object.values(UNESCOEndangerment).filter((s) => typeof s === 'number')}
          noneSelectedLabel="Any endangerment level"
          allSelectedLabel="Any defined endangerment level"
          limitWidth={false}
        />
      );
    case Field.CLDRCoverage:
      return (
        <EnumDropdownMultiSelect<CLDRCoverageLevel>
          value={cldrCoverage}
          onChange={(newValue: CLDRCoverageLevel[]) => updatePageParams({ cldrCoverage: newValue })}
          getLabel={getCoverageLevelName}
          options={Object.values(CLDRCoverageLevel).filter((s) => typeof s === 'number')}
          noneSelectedLabel="Any CLDR coverage level"
          allSelectedLabel="Any CLDR coverage level"
          limitWidth={false}
        />
      );
    case Field.TerritoryScope:
      return (
        <EnumDropdownMultiSelect<TerritoryScope>
          value={territoryScopes}
          onChange={(newValue: TerritoryScope[]) => updatePageParams({ territoryScopes: newValue })}
          getLabel={getTerritoryScopeLabel}
          options={Object.values(TerritoryScope).filter((s) => typeof s === 'number')}
          noneSelectedLabel="Any territory"
          allSelectedLabel="Any territory"
          limitWidth={false}
        />
      );
    case Field.SourceForLanguage:
      return <LanguageStandardSelector />;
    case Field.DigitalSupport:
    case Field.Population:
    case Field.Name:
    case Field.WritingSystem:
    case Field.LanguageList:
    case Field.LanguageFamily:
    case Field.Organization:
    case Field.TerritoryList:
      return <FilterToggle field={field} />;
    default:
      enforceExhaustiveSwitch(field);
  }
}

function FilterToggle({ field }: { field: FilterField }) {
  const params = usePageParams();
  const removeFilter = useRemoveFilter();
  const filterLabels = useFilterLabels();
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="outline" title={filterLabels[field]}>
            <div className=" truncate text-ellipsis">{filterLabels[field]}</div>
            <ChevronDownIcon />
          </Button>
        }
      />
      <PopoverContent>
        {isFilterActive(field, params) && (
          <Button
            data-testid="remove-filter-button"
            onClick={() => removeFilter(field)}
            variant="destructive"
          >
            <XIcon />
            Remove filter
          </Button>
        )}
        <FilterSelector field={field} />
      </PopoverContent>
    </Popover>
  );
}

export default FilterButton;
