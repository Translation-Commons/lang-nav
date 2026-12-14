import React from 'react';

import usePageParams from '@features/params/usePageParams';

import { Checkbox } from '@shared/ui/checkbox';

const NewMapToggle: React.FC = () => {
  const { showNewMap, setShowNewMap } = usePageParams();
  return (
    <label className="flex cursor-pointer items-center gap-2 self-start text-sm">
      <Checkbox checked={showNewMap} onCheckedChange={(checked) => setShowNewMap(checked)} />
      Try the new map (beta)
    </label>
  );
};

export default NewMapToggle;
