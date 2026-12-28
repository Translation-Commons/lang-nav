import { Key, useCallback } from 'react';

import InternalLinkButton from '@features/params/InternalLinkButton';
import { PageParams } from '@features/params/PageParamTypes';
import usePageParams from '@features/params/usePageParams';

type Props<T> = {
  options: T[];
  paramKey: keyof PageParams;
  getLabel?: (option: T) => string;
};

const EnumButtonsMultiSelect = <T extends Key>({ options, paramKey, getLabel }: Props<T>) => {
  const { [paramKey]: paramValue } = usePageParams();

  const getNewParams = useCallback(
    (option: T) => {
      if (!(paramValue as T[]).includes(option))
        return { [paramKey]: [...(paramValue as T[]), option] };

      return { [paramKey]: (paramValue as T[]).filter((m) => m !== option) };
    },
    [paramValue, paramKey],
  );

  return (
    <div className="flex flex-wrap gap-1">
      {options.map((o) => (
        <InternalLinkButton
          key={o}
          params={getNewParams(o)}
          variant={(paramValue as T[]).includes(o) ? 'active' : 'outline'}
          keepOldParams={true}
          showWindowIcon={false}
        >
          {getLabel ? getLabel(o) : String(o)}
        </InternalLinkButton>
      ))}
      <InternalLinkButton
        params={{ [paramKey]: [] }}
        variant={
          (paramValue as T[]).length === 0 || (paramValue as T[]).length === options.length
            ? 'active'
            : 'outline'
        }
        keepOldParams={true}
        showWindowIcon={false}
      >
        Any
      </InternalLinkButton>
    </div>
  );
};

export default EnumButtonsMultiSelect;
