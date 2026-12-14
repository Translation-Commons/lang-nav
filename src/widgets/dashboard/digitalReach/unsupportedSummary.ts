import {
  DigitalSupportCategory,
  DigitalSupportTier,
} from '@entities/tech/digitalSupport/DigitalSupportTypes';

import { CoverageData, CoverageLanguage, CoverageRow } from './coverageData';

export enum ToolGroup {
  All = 'all',
  Communication = 'communication',
  Content = 'content',
  Interfaces = 'interfaces',
  AI = 'ai',
}

export function isRowInGroup(row: CoverageRow, group: ToolGroup): boolean {
  switch (group) {
    case ToolGroup.All:
      return true;
    case ToolGroup.Communication:
      return row.tier === DigitalSupportTier.Communication;
    case ToolGroup.Content:
      return row.tier === DigitalSupportTier.Content;
    case ToolGroup.Interfaces:
      return row.tier === DigitalSupportTier.Interfaces;
    case ToolGroup.AI:
      return row.cat === DigitalSupportCategory.AIKnowledgeTools;
  }
}

/** 0 means "no tools at all"; otherwise languages supported by under this share of the tools. */
export type SupportThreshold = 0 | 0.1 | 0.25 | 0.5;

export type UnsupportedLanguage = CoverageLanguage & {
  toolCount: number;
};

export type UnsupportedSummary = {
  languageCount: number;
  speakerCount: number;
  toolTotal: number;
  largest: UnsupportedLanguage[];
};

export function getUnsupportedSummary(
  data: CoverageData,
  {
    group = ToolGroup.All,
    threshold = 0,
    limit = 8,
  }: { group?: ToolGroup; threshold?: SupportThreshold; limit?: number } = {},
): UnsupportedSummary {
  const rows = data.rows.filter((row) => isRowInGroup(row, group));
  const counts = new Uint16Array(data.languages.length);
  rows.forEach((row) => row.supported.forEach((i) => counts[i]++));
  const matches = (count: number) =>
    threshold === 0 ? count === 0 : count / (rows.length || 1) < threshold;

  const unsupported: UnsupportedLanguage[] = [];
  data.languages.forEach((l, i) => {
    if (matches(counts[i])) unsupported.push({ ...l, toolCount: counts[i] });
  });
  return {
    languageCount: unsupported.length,
    speakerCount: unsupported.reduce((sum, l) => sum + l.pop, 0),
    toolTotal: rows.length,
    largest: unsupported.slice(0, limit),
  };
}
