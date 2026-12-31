import React from 'react';

import { LanguageData } from '@entities/language/LanguageTypes';
import { useDigitalSupportContext } from '@entities/tech/digitalSupport/DigitalSupportContext';

import DigitalSupportTableBody from './DigitalSupportTableBody';
import DigitalSupportTableHeader from './DigitalSupportTableHeader';

type Props = {
  ents: LanguageData[];
  isPending: boolean;
};

const DigitalSupportTable: React.FC<Props> = ({ ents, isPending }) => {
  const { visibleColumns } = useDigitalSupportContext();
  return (
    <table className="mt-1">
      <colgroup>
        <col id="col-code" className="sticky left-0 w-16 bg-background z-15" />
        <col id="col-name" />
        <col id="col-pin" />
        <col id="col-population" />
        <col id="col-literacy" />
        <col id="col-languse" />
        {visibleColumns.map(({ cat }, index) => (
          <col key={index} className={cat == null ? 'border-l-2' : ''} />
        ))}
      </colgroup>
      <DigitalSupportTableHeader />
      <DigitalSupportTableBody ents={ents} isPending={isPending} />
    </table>
  );
};

export default DigitalSupportTable;
