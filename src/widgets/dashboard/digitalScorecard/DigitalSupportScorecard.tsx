import LoadingStageDisplay from '@features/data/context/LoadingStageDisplay';
import usePagination from '@features/pagination/usePagination';
import VisibleItemsMeter from '@features/pagination/VisibleItemsMeter';
import LanguageFocusTabs from '@features/params/LanguageFocusTabs';
import useFilteredEntities from '@features/transforms/filtering/useFilteredEntities';

import { LanguageData } from '@entities/language/LanguageTypes';
import { DigitalSupportProvider } from '@entities/tech/digitalSupport/DigitalSupportContext';
import DigitalSupportOptions from '@entities/tech/digitalSupport/DigitalSupportOptions';

import DigitalSupportTable from './DigitalSupportTable';

const DigitalSupportScorecard = () => {
  const { getCurrentEntities } = usePagination<LanguageData>();
  const { filteredEntities, isPending, allEntities } = useFilteredEntities<LanguageData>({});
  const currentEntities = getCurrentEntities(filteredEntities);

  return (
    <div className="flex flex-col gap-4 items-center">
      <DigitalSupportProvider>
        <div>
          This table shows a summary of the digital support factors for each language. Use the
          filter options to narrow down the languages displayed.
        </div>
        <LanguageFocusTabs label="Language sets:" />
        <div className="flex flex-row gap-2">
          <div>
            <VisibleItemsMeter ents={allEntities} />
            <DigitalSupportTable ents={currentEntities} isPending={isPending} />
          </div>
          <DigitalSupportOptions />
        </div>
      </DigitalSupportProvider>
      <LoadingStageDisplay />
    </div>
  );
};

export default DigitalSupportScorecard;
