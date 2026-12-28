import { Key } from 'react';

import InternalLinkButton from '@features/params/InternalLinkButton';
import { PageParams } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';

type Props<T> = {
  options: T[];
  paramKey: keyof PageParams;
  getLabel?: (option: T) => string;
};

const EnumButtons = <T extends Key>({ options, paramKey, getLabel }: Props<T>) => {
  const { [paramKey]: paramValue } = usePageParams();

  return (
    <div className="flex flex-wrap gap-1">
      {options.map((o) => (
        <InternalLinkButton
          key={o}
          params={{ [paramKey]: o }}
          variant={paramValue === o ? 'active' : 'outline'}
          keepOldParams={true}
          showWindowIcon={false}
        >
          {getLabel ? getLabel(o) : String(o)}
        </InternalLinkButton>
      ))}
    </div>
  );
};

export default EnumButtons;
