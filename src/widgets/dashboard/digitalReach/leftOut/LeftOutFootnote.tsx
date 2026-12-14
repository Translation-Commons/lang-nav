import React from 'react';

import { CoverageData } from '../coverageData';
import { formatCount } from '../coverageFormat';

const LeftOutFootnote: React.FC<{ data: CoverageData }> = ({ data }) => (
  <p className="text-xs text-muted-foreground">
    Based on {formatCount(data.languages.length)} languages and {data.rows.length} technologies with
    yes/no availability data. Sign languages are left out, since these tools work with written text.
    Macrolanguages such as Arabic are counted once, through their standard or largest variety.
    Speaker counts add first- and second-language speakers, so one person can be counted for more
    than one language.
  </p>
);

export default LeftOutFootnote;
