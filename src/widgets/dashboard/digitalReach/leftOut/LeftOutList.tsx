import React from 'react';

import usePageParams from '@features/params/usePageParams';

import CountOfPeople from '@shared/ui/CountOfPeople';

import { UnsupportedLanguage } from '../unsupportedSummary';

type Props = {
  languages: UnsupportedLanguage[];
  toolTotal: number;
  showToolCount: boolean;
};

const LeftOutList: React.FC<Props> = ({ languages, toolTotal, showToolCount }) => {
  const { updatePageParams } = usePageParams();
  if (languages.length === 0) return null;

  return (
    <ol className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
      {languages.map(({ lang, pop, toolCount }, i) => (
        <li key={lang.ID} className="border-t py-4">
          <button
            type="button"
            data-slot="story-button"
            onClick={() => updatePageParams({ entID: lang.ID })}
            className="group flex w-full cursor-pointer flex-col items-start gap-1 text-left"
          >
            <span className="text-xs text-muted-foreground tabular-nums">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="text-lg/snug font-semibold group-hover:underline">
              {lang.nameDisplay}
            </span>
            <span className="text-sm text-muted-foreground">
              {lang.codeDisplay} ·{' '}
              {pop > 0 ? (
                <>
                  <CountOfPeople count={pop} compact /> speakers
                </>
              ) : (
                'Speakers unknown'
              )}
              {showToolCount && ` · ${toolCount} of ${toolTotal} tools`}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
};

export default LeftOutList;
