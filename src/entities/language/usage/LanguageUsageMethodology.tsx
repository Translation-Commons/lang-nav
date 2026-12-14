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
      'Regional languages are considered in the next category.',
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
    examples: ['ase', 'nan', 'ckb'],
  },
  {
    answer: LanguageUse.Vernacular,
    prompt: 'Is it commonly used in everyday spoken contexts among families and friends?',
    notes: [
      'It should have L1 (native) speakers still.',
      'It may be taught in elementary schools but not in higher education.',
      'People by default use a different language in public and/or formal contexts.',
    ],
    examples: ['jam', 'wuu', 'ary'],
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
    examples: ['gla', 'ain', 'amw'],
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
      'Is the language primarily preserved in documents rather than used for communication or active cultural events?',
    notes: ['Attested languages without direct records are also included here.'],
    examples: ['ang', 'lzh', 'egy'],
  },
];

const FALSE_EQUIVALENCES: { statements: [string, string]; explanation: string }[] = [
  {
    statements: ['Official', 'Standard'],
    explanation:
      'Constitional recognition alone is insufficient -- it has to be used as the actual working language. For example, in Madagascar, Malagasy is the official language and used in everyday speech, but French is used in government and formal contexts.',
  },
  {
    statements: ['Has Institute', 'Institutional'],
    explanation:
      'One of the most valuable steps in language vitality is an established language institute, but its mere existence does not guarantee widespread use nor official recognition.',
  },
  {
    statements: ['Teaching a language', 'Teaching in a language'],
    explanation:
      'Language courses and early education may be taught in vernacular languages -- but if the languages are not used as a medium of instruction in higher education it is less likely to be used in business or official contexts, thereby not institutional.',
  },
  {
    statements: ['Extinct', 'No living usage'],
    explanation:
      'Extinct often usually refers that a language does not have native speakers. However they may have a role in religious ceremonies (Liturgical) or are still perserved in some part of the community or undergoing revitalization (Heritage).',
  },
  {
    statements: ['Market use', 'Business use'],
    explanation:
      'A language may be used in market transactions without being the primary language of business or official contexts, thereby remaining a vernacular language.',
  },
];

const LanguageUsageMethodology = () => {
  return (
    <div className="max-w-200 mx-auto">
      <div className="rounded-lg border p-4 grid grid-cols-[1fr_10fr_1fr_3fr_2fr] gap-0 text-center">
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
              <LanguageUseIcon
                use={node.answer}
                colored
                aria-label={getLanguageUseLabel(node.answer)}
              />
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
      <table>
        <tbody>
          <tr>
            <th colSpan={2}>False equivalences</th>
          </tr>
          {FALSE_EQUIVALENCES.map(({ statements, explanation }) => (
            <tr key={statements.join('-')}>
              <th>{statements.join(' ≠ ')}</th>
              <td className="p-1">{explanation}</td>
            </tr>
          ))}
        </tbody>
      </table>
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
    </div>
  );
}

export default LanguageUsageMethodology;
