import { ChevronLeftIcon } from 'lucide-react';
import React, { useState } from 'react';

import { Button } from './button';

type CommaSeparatedProps = {
  children: React.ReactNode;
  limit?: number | null; // Optionally will clamp the list
  limitText?: 'words' | 'short';
  separator?: string; // Optionally specify a custom separator between items
};

const CommaSeparated: React.FC<CommaSeparatedProps> = ({
  children,
  limit = 4,
  limitText = 'words',
  separator = ', ',
}) => {
  const childArray = React.Children.toArray(children);
  const [expanded, setExpanded] = useState(false);
  const countOverLimit = childArray.length - (limit ?? 0);

  return (
    <span>
      {childArray
        .slice(0, !expanded && limit && countOverLimit > 1 ? limit : undefined)
        .map((child, index) => (
          <React.Fragment key={index}>
            {child}
            {index < childArray.length - 1 && separator}
          </React.Fragment>
        ))}{' '}
      {limit && countOverLimit > 1 && (
        <Button
          className="px-1 py-0 h-5 font-normal"
          onClick={() => setExpanded((prev) => !prev)}
          variant="secondary"
        >
          <ButtonText isExpanded={expanded} countOverLimit={countOverLimit} limitText={limitText} />
        </Button>
      )}
    </span>
  );
};

function ButtonText({
  isExpanded,
  countOverLimit,
  limitText,
}: {
  isExpanded: boolean;
  countOverLimit: number;
  limitText: 'words' | 'short';
}) {
  if (limitText === 'words') {
    return isExpanded ? <>see less</> : <>+{countOverLimit} more</>;
  }
  return isExpanded ? <ChevronLeftIcon /> : <>+{countOverLimit}</>;
}

export default CommaSeparated;
