import React from 'react';

import useFilteredEntities from '@features/transforms/filtering/useFilteredEntities';

import { LanguageData } from '../LanguageTypes';

import LanguageUsageMethodology from './LanguageUsageMethodology';
import LanguageUsageTable from './LanguageUsageTable';

const LanguageUsageReport: React.FC = () => {
  const { filteredEntities: langs } = useFilteredEntities<LanguageData>({});

  return (
    <div>
      This tool helps to justify & classify language usage based on various criteria. This affects
      how some population numbers are computed.
      <details>
        <summary className="hover:cursor-pointer">Decision Methodology</summary>
        <LanguageUsageMethodology />
      </details>
      <LanguageUsageTable langs={langs} />
    </div>
  );
};

export default LanguageUsageReport;
