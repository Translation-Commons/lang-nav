import { MailIcon } from 'lucide-react';
import { useState } from 'react';

import LinkButton from '@shared/ui/LinkButton';
import { Textarea } from '@shared/ui/textarea';

import { getFeedbackEmailBody } from './getFeedbackEmailBody';

const FEEDBACK_EMAIL = 'langnav-outreach@translationcommons.org';

export function FeedbackEmailForm() {
  const [type, setType] = useState('General feedback');
  const [message, setMessage] = useState('');

  const subject = `[LangNav Feedback] ${type}`;
  const body = getFeedbackEmailBody({ type, message });

  const mailtoUrl =
    `mailto:${FEEDBACK_EMAIL}` +
    `?subject=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(body)}`;

  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <label>Report a specific Issue</label>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25em' }}>
        <label style={{ fontWeight: 500, color: 'var(--color-muted-foreground)' }}>Type</label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          style={{
            padding: '0.5em',
            border: '1px solid var(--color-border)',
            borderRadius: '0.5em',
            color: 'var(--color-foreground)',
            backgroundColor: 'var(--color-background)',
          }}
        >
          <option>Bug</option>
          <option>Data issue</option>
          <option>Feature request</option>
          <option>General feedback</option>
        </select>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25em' }}>
        <label style={{ fontWeight: 500, color: 'var(--color-muted-foreground)' }}>Message</label>
        <Textarea
          rows={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="What did you notice or suggest?"
          className="field-sizing-fixed"
        />
      </div>
      <LinkButton href={mailtoUrl} title="Send us an email!">
        <MailIcon />
        Open email
      </LinkButton>
    </div>
  );
}
