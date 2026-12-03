import { MailIcon } from 'lucide-react';
import { PropsWithChildren } from 'react';

type Props = PropsWithChildren<{
  className?: string;
  href: string;
  showDomainOnly?: boolean;
}>;

const ExternalLink = ({ href, children, showDomainOnly = false, className }: Props) => {
  const displayText = showDomainOnly ? new URL(href).hostname : (children ?? href);

  if (children == null) {
    return (
      <ExternalLink href={href} className={className}>
        {displayText}
      </ExternalLink>
    );
  }
  if (href.startsWith('mailto')) {
    return (
      <a
        className={className}
        href={href}
        target="_blank"
        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25em' }}
        rel="noreferrer"
      >
        {displayText}{' '}
        <span aria-hidden="true">
          <MailIcon display="block" size="1em" />
        </span>
      </a>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {displayText} <span aria-hidden="true">↗</span>
    </a>
  );
};

export default ExternalLink;
