import { DetailsFieldType } from '@widgets/details/DetailsTypes';
import getDetailsEntList from '@widgets/details/getDetailsEntList';

import { uniqueBy } from '@shared/lib/setUtils';

import { WritingSystemData } from './WritingSystemTypes';

export const WritingSystemConnectionsFields: DetailsFieldType<WritingSystemData>[] = [
  getDetailsEntList({ label: 'Languages' }, (ws) =>
    uniqueBy(
      [ws.primaryLanguage, ...Object.values(ws.languages ?? {})].filter((c) => c != null),
      (l) => l.ID,
    ),
  ),
  getDetailsEntList({ label: 'Territory of Origin' }, (ws) => ws.territoryOfOrigin),
  getDetailsEntList(
    { label: 'Locales', description: 'Where the Writing System is explicitly defined.' },
    (ws) => ws.localesWhereExplicit,
    'code',
  ),
  getDetailsEntList({ label: 'Originated from' }, (ws) => ws.parentWritingSystem),
  getDetailsEntList({ label: 'Inspired' }, (ws) => ws.childWritingSystems),
  getDetailsEntList({ label: 'Contains' }, (ws) => ws.containsWritingSystems),
  getDetailsEntList({ label: 'Keyboards' }, (ws) => ws.outputKeyboards),
];
