import { ArrowRightIcon } from 'lucide-react';
import React from 'react';

import LangNavPageName from '@pages/LangNavPageName';

import ReportID from '@widgets/reports/ReportID';

import InternalLink from '@features/params/InternalLink';

const StoryClosing: React.FC = () => (
  <section className="flex flex-col gap-3 border-t pt-12">
    <h2 className="text-2xl/tight font-semibold">Look up a single language.</h2>
    <p className="max-w-[60ch] text-base/relaxed text-muted-foreground">
      The Digital Support scorecard lists each of these tools for each language. You can filter it
      down to the languages you care about.
    </p>
    <InternalLink
      page={LangNavPageName.Digital}
      params={{ reportID: ReportID.DigitalScorecard }}
      className="flex items-center gap-1.5 self-start text-sm font-medium"
    >
      Open the scorecard
      <ArrowRightIcon className="size-4" />
    </InternalLink>
  </section>
);

export default StoryClosing;
