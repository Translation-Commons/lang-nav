import React, { Fragment, PropsWithChildren } from 'react';

import HoverableEntityRef from '@features/layers/hovercard/HoverableEntityRef';

import { EntityType } from '@entities/types/EntityTypes';

import { getLanguageUseColor, getLanguageUseLabel } from '@strings/LanguageUseStrings';

import LanguageUse from './LanguageUse';
import LanguageUseIcon from './LanguageUseIcon';

const NODES: {
  prompt: string;
  answer: LanguageUse;
  examples: string[];
  additionalCriteria?: string[];
}[] = [
  {
    answer: LanguageUse.Standard,
    prompt:
      'Are university courses and national government deliberations conducted in this language?',
    additionalCriteria: [
      'Government deliberations and legal proceedings are conducted in this language.',
      'Office work is conducted in this language.',
      'University courses are conducted in this language.',
    ],
    examples: ['eng', 'cmn', 'arb'],
  },
  {
    answer: LanguageUse.Institutional,
    prompt:
      'Is school instruction, regional government use, and office work conducted in this language?',
    additionalCriteria: [
      'Officially supported by the government.',
      'Regional governments used this language but national standards may not.',
      'High school instruction is conducted in this language, but not necessarily at the university level.',
      'Books are commonly published in this language.',
    ],
    examples: ['pcm', 'hak', 'arz'],
  },
  {
    answer: LanguageUse.Vernacular,
    prompt: 'Is it commonly used in everyday spoken contexts among families and friends?',
    additionalCriteria: [
      'Used in everyday spoken contexts among families and friends.',
      'People by default use a different language in public and/or formal contexts.',
      'When encountering a stranger, speakers may switch to a different language.',
      'Not used in university to teach subjects.',
      'Still has a notable L1 (first language learners) community.',
    ],
    examples: ['jam', 'fos', 'ary'],
  },
  {
    answer: LanguageUse.Liturgical,
    prompt: 'Is the language used in religious texts and ceremonies?',
    additionalCriteria: [
      'Not used in everyday spoken contexts.',
      'May be used in other contexts but is primarily known for its use in religious contexts.',
    ],
    examples: ['lat', 'xct', 'ave'],
  },
  {
    answer: LanguageUse.Heritage,
    prompt:
      'Is the language used by communities to maintain a connection with their cultural or ancestral roots?',
    additionalCriteria: [
      'Not used in everyday spoken contexts.',
      'Subject to active revitalization efforts.',
      'Recognized by the community or local government.',
    ],
    examples: ['gla', 'fos', 'cop'],
  },
  {
    answer: LanguageUse.Constructed,
    prompt:
      'Was the language recently created intentionally as an auxiliary communication system or artistic exercise?',
    additionalCriteria: [
      'Created by a single author or small group.',
      'Did not evolve naturally, rather was intentionally created.',
      'Used as an auxiliary communication system, (eg. Esperanto).',
      'Used as an artistic exercise (eg. Klingon).',
    ],
    examples: ['epo', 'zbl', 'tok'],
  },
  {
    answer: LanguageUse.Archival,
    prompt:
      'Regardless of historic usage, is the language primarily preserved in documents rather than used for communication or heritage?',
    examples: ['ang', 'txg', 'egy'],
  },
];

const LanguageUsageMethodology = () => {
  return (
    <div className="rounded-lg border p-4 grid grid-cols-[1fr_10fr_1fr_3fr_2fr] gap-0 text-center max-w-200 mx-auto">
      <div className="col-span-5">
        Languages are labeled by their most prominent usage type since that is the most direct way
        to categorize them for practical purposes. Understandably, languages may be used in an
        variety of ways: most institutional languages are vernaculars, any language can be used in
        religious practices.
      </div>

      {/* Header */}
      <div>{/* L1 callout */}</div>
      <div className="font-bold">Criteria</div>
      <div />
      <div className="font-bold">Result</div>
      <div className="font-bold ml-2">Examples</div>

      {/* Body */}
      <div className="row-span-5">
        <L1Bracket />
      </div>
      {NODES.map((node, index) => (
        <Fragment key={index}>
          {index >= 3 && <div className="row-span-2">{/* No L1 note */}</div>}
          <Box>{node.prompt}</Box>
          <Affirmation />
          <Box
            className={'flex flex-col gap-2 items-center justify-center'}
            style={{ border: `1px solid var(--${getLanguageUseColor(node.answer)})` }}
          >
            <LanguageUseIcon use={node.answer} colored />
            {getLanguageUseLabel(node.answer)}
          </Box>
          <Examples examples={node.examples} />

          {index == 2 && <div>{/* L1 note does not stretch over the No */}</div>}
          <Negation />
          <div className="col-span-3" />
        </Fragment>
      ))}
      <div>{/* No L1 note */}</div>
      <Box>Not classified</Box>
    </div>
  );
};

const Box: React.FC<PropsWithChildren<{ className?: string; style?: React.CSSProperties }>> = ({
  children,
  className,
  style,
}) => {
  return (
    <div className={`rounded-md shadow-md border p-2 ${className ?? ''}`} style={style}>
      {children}
    </div>
  );
};

function Examples({ examples }: { examples: string[] }) {
  return (
    <div className="flex flex-col gap-1 ml-2 text-xs">
      {examples.map((lang) => (
        <HoverableEntityRef
          key={lang}
          entRef={{
            type: EntityType.Language,
            ID: lang,
            name: lang,
          }}
        />
      ))}
    </div>
  );
}

function Affirmation() {
  return (
    <div className="h-full flex flex-col items-center justify-center">
      Yes
      <svg viewBox="0 0 25 12">
        <path d="M0 6 H 24" stroke="var(--muted-foreground)" />
        <path d="M21 3 L24 6 L21 9" stroke="var(--muted-foreground)" fill="none" />
      </svg>
    </div>
  );
}

function Negation() {
  return (
    <div className="w-full flex flex-row items-center justify-center">
      No
      <svg className="size-6" viewBox="0 0 12 13">
        <path d="M6 0 V 11" stroke="var(--muted-foreground)" />
        <path d="M3.5 8 L6 11 L8.5 8" stroke="var(--muted-foreground)" fill="none" />
      </svg>
    </div>
  );
}

function L1Bracket() {
  return (
    <div className="row-span-3 flex flex-row items-center justify-center">
      <div className="flex flex-col items-center justify-center h-full">
        <div>Has</div>
        <div>L1 (First</div>
        <div>Language)</div>
        <div>Speakers</div>
      </div>
      {/* a giant bracket */}
      <div className="h-full w-6 border-secondary border-r-0"> </div>
      {/* A giant curly brace */}
      {/* <svg className="h-full w-6" viewBox="0 0 6 100">
        <path d="M3 0 C0 25, 0 75, 3 100" stroke="var(--muted-foreground)" fill="none" />
      </svg> */}
    </div>
  );
}

export default LanguageUsageMethodology;
