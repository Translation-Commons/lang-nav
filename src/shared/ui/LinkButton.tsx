import { ArrowUpRightIcon } from 'lucide-react';
import React from 'react';

import { Button } from '@shared/ui/button';

type Props = {
  href: string;
  title?: string;
  disabled?: boolean;
};

/**
 * For external links
 */
export default function LinkButton({
  href,
  children,
  title,
  disabled,
}: React.PropsWithChildren<Props>) {
  return (
    <Button
      nativeButton={false}
      role="link"
      variant="secondary"
      disabled={disabled}
      render={
        <a href={href} target="_blank" rel="noopener noreferrer" title={title ?? href}>
          {children} <ArrowUpRightIcon />
        </a>
      }
    />
  );
}
