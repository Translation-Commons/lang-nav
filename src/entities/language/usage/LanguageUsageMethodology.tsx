import React, { Fragment, PropsWithChildren } from 'react';

import HoverableEntityRef from '@features/layers/hovercard/HoverableEntityRef';

import { EntityType } from '@entities/types/EntityTypes';

import { getLanguageUseColor, getLanguageUseLabel } from '@strings/LanguageUseStrings';

import LanguageUse from './LanguageUse';
import LanguageUseIcon from './LanguageUseIcon';

const NODES: { prompt: string; answer: LanguageUse; examples: string[] }[] = [
  {
    prompt:
      'Is the language widely used in official or formal contexts (work, school, books, government)?',
    answer: LanguageUse.Institutional,
    examples: ['eng', 'cmn', 'arb'],
  },
  {
    prompt:
      'Is the language commonly used in everyday spoken contexts among families and friends? Is there a notable L1 community?',
    answer: LanguageUse.Vernacular,
    examples: ['jam', 'hak', 'ary'],
  },
  {
    prompt:
      'Is the language used in religious texts and ceremonies, rather than interpersonal communication?',
    answer: LanguageUse.Liturgical,
    examples: ['lat', 'xct', 'ave'],
  },
  {
    prompt:
      'Is the language used by communities to maintain a connection with their cultural or ancestral roots, but not in everyday spoken contexts? Perhaps it is subject to active revitalization efforts?',
    answer: LanguageUse.Heritage,
    examples: ['gla', 'fos', 'cop'],
  },
  {
    prompt:
      'Was the language recently created intentionally as an auxiliary communication system or artistic exercise?',
    answer: LanguageUse.Constructed,
    examples: ['epo', 'zbl', 'tok'],
  },
  {
    prompt:
      'Regardless of historic usage, is the language primarily preserved in documents rather than used for communication or heritage?',
    answer: LanguageUse.Archival,
    examples: ['ang', 'txg', 'egy'],
  },
];

const LanguageUsageMethodology = () => {
  return (
    <div className="rounded-lg border p-4 grid grid-cols-[10fr_1fr_3fr_2fr] gap-0 text-center max-w-200 mx-auto">
      <div className="col-span-4">
        Languages are labeled by their most prominent usage type since that is the most direct way
        to categorize them for practical purposes. Understandably, languages may be used in an
        variety of ways: most institutional languages are vernaculars, any language can be used in a
        religion.
      </div>
      <div className="font-bold">Criteria</div>
      <div />
      <div className="font-bold">Result</div>
      <div className="font-bold ml-2">Examples</div>
      {NODES.map((node, index) => (
        <Fragment key={index}>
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
          <Negation />
          <div className="col-span-3" />
        </Fragment>
      ))}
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

export default LanguageUsageMethodology;
