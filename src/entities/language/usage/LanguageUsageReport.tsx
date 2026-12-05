import React, { useCallback } from 'react';

import useFilteredEntities from '@features/transforms/filtering/useFilteredEntities';

import CopyButton from '@shared/ui/CopyButton';

import { getLanguageUseExportKey } from '@strings/LanguageUseStrings';

import { LanguageData } from '../LanguageTypes';

import LanguageUsageMethodology from './LanguageUsageMethodology';
import LanguageUsageTable from './LanguageUsageTable';

const LanguageUsageReport: React.FC = () => {
  const { filteredEntities: langs } = useFilteredEntities<LanguageData>({});
  const getTextToCopy = useCallback(
    () =>
      langs
        .map((lang) =>
          lang.primaryUse != null
            ? lang.ID + '\t' + getLanguageUseExportKey(lang.primaryUse) + '\n'
            : '',
        )
        .join(''),
    [langs],
  );

  return (
    <div>
      This tool helps to justify & classify language usage based on various criteria. This affects
      how some population numbers are computed.
      <details>
        <summary className="hover:cursor-pointer">Decision Methodology</summary>
        <LanguageUsageMethodology />
      </details>
      <LanguageUsageTable langs={langs} />
      <CopyButton getTextToCopy={getTextToCopy}>
        Copy data to update <span className="font-mono text-[10px]">languageUse.tsv</span>
      </CopyButton>
    </div>
  );
};

export default LanguageUsageReport;
