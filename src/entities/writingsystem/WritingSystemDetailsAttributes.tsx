import { DetailsFieldType } from '@widgets/details/DetailsTypes';

import CountOfPeople from '@shared/ui/CountOfPeople';

import { WritingSystemData } from './WritingSystemTypes';

export const WritingSystemAttributeFields: DetailsFieldType<WritingSystemData>[] = [
  { label: 'Scope', getContent: (ws: WritingSystemData) => ws.scope },
  {
    label: 'Direction',
    getContent: (ws: WritingSystemData) => (ws.rightToLeft ? 'Right to Left' : 'Left to Right'),
  },
  { label: 'Sample', getContent: (ws: WritingSystemData) => ws.sample },
  {
    label: 'Characters',
    getContent: (ws: WritingSystemData) => (
      <div className="line-clamp-2">{Array.from(ws.characters ?? []).join('\u200B')}</div>
    ),
    getExpandedContent: (ws: WritingSystemData) => Array.from(ws.characters ?? []).join('\u200B'),
    getHasData: (ws: WritingSystemData) => (ws.characters?.size ?? 0) > 0,
  },
  {
    label: 'Unicode Support',
    getContent: (ws: WritingSystemData) =>
      ws.unicodeVersion != null ? (
        `since version ${ws.unicodeVersion}`
      ) : (
        <em>Not supported by Unicode</em>
      ),
  },
  {
    label: 'Population',
    description:
      'Population estimates come from aggregating the number of people using the languages that use this writing system in various territories. This could easily be undercounting or overcounting so take with a grain of salt.',
    getContent: (ws: WritingSystemData) =>
      (ws.population ?? 0) > 100 ? (
        <CountOfPeople count={ws.population} />
      ) : (
        <em>Population data is unavailable or unreliable</em>
      ),
  },
];
