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
  notes?: string[];
}[] = [
  {
    answer: LanguageUse.Standard,
    prompt:
      'Is it the de-facto language for official proceedings, office work, and instruction in higher education?',
    examples: ['eng', 'cmn', 'arb'],
    notes: [
      'A language is not considered standard if it is official but not the actual operating language.',
      'A good predictor is that university students take most of their courses in this language.',
    ],
  },
  {
    answer: LanguageUse.Institutional,
    prompt:
      'Used as an established working language or medium of instruction, but not generally across all formal domains of society.?',
    notes: [
      'Regional or local governments use this language but national bodies do not.',
      'High school instruction is conducted in this language, but not necessarily at the university level.',
    ],
    examples: ['pcm', 'nan', 'arz'],
  },
  {
    answer: LanguageUse.Vernacular,
    prompt: 'Is it commonly used in everyday spoken contexts among families and friends?',
    notes: [
      'It should have L1 (native) speakers still.',
      'It may be taught in elementary schools but not in higher education.',
      'People by default use a different language in public and/or formal contexts.',
    ],
    examples: ['jam', 'hak', 'ary'],
  },
  {
    answer: LanguageUse.Liturgical,
    prompt: 'Is the language used in religious texts and ceremonies?',
    notes: [
      'These languages may have native speakers or government support, it is largely used just for religious purposes.',
    ],
    examples: ['lat', 'xct', 'ave'],
  },
  {
    answer: LanguageUse.Heritage,
    prompt:
      'Is the language used by communities to maintain a connection with their cultural or ancestral roots?',
    notes: [
      'Typically subject to active revitalization efforts.',
      'Language learners usually do not use this to communicate in everyday contexts.',
    ],
    examples: ['gla', 'fos', 'cop'],
  },
  {
    answer: LanguageUse.Constructed,
    prompt:
      'Was the language recently created intentionally as an auxiliary communication system or artistic exercise?',
    notes: [
      'May be used as an auxiliary language -- acting as a supplemental language to bridge linguistic divides.',
      'Alternatively, may be a philosophical or artistic exploration in language design.',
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
          <Box className="text-left">
            {node.prompt}
            <ul className="list-disc list-inside text-xs text-muted-foreground">
              {node.notes?.map((note, i) => (
                <li key={i}>{note}</li>
              ))}
            </ul>
          </Box>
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
      <div className="mb-1">Yes</div>
      <div className="w-[90%] border-t-2 border-muted-foreground" />
      <div className="w-full flex flex-row items-center justify-end translate-y-[-5px]">
        <div className="h-2 w-2 border-r-2 border-t-2 border-muted-foreground rotate-45 translate-x-[-2px]" />
      </div>
    </div>
  );
}

function Negation() {
  return (
    <div className="w-full flex flex-row items-center justify-center">
      <div className="mr-2">No</div>
      <div className="h-[90%] w-0 border-l-2 border-muted-foreground" />
      <div className="h-full flex flex-col items-center justify-end translate-x-[3px]">
        <div className="h-2 w-2 border-r-2 border-b-2 border-muted-foreground rotate-45 translate-x-[-100%] -translate-y-[2px]" />
      </div>
    </div>
  );
}

function L1Bracket() {
  return (
    <div className="flex flex-row items-center justify-center h-full">
      <div className="flex flex-col items-end justify-center h-full">
        <div>Has L1</div>
        <div>(Native)</div>
        <div>Speakers</div>
      </div>
      {/* a giant bracket */}
      <div className="h-0 w-2 border-b-2 border-muted-foreground"> </div>
      <div className="h-[90%] w-2 border-2 border-muted-foreground border-r-0"> </div>
      {/* A giant curly brace */}
      {/* <svg className="h-full w-6" viewBox="0 0 6 100">
        <path d="M3 0 C0 25, 0 75, 3 100" stroke="var(--muted-foreground)" fill="none" />
      </svg> */}
    </div>
  );
}

export default LanguageUsageMethodology;
