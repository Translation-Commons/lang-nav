import { SupportThreshold, ToolGroup } from '../unsupportedSummary';

export const THRESHOLD_OPTIONS: { value: SupportThreshold; label: string }[] = [
  { value: 0, label: 'none' },
  { value: 0.1, label: '<10%' },
  { value: 0.25, label: '<25%' },
  { value: 0.5, label: '<50%' },
];

export const TOOL_GROUP_OPTIONS: { value: ToolGroup; label: string; noun: string }[] = [
  { value: ToolGroup.All, label: 'All tools', noun: 'tools' },
  { value: ToolGroup.Communication, label: 'Communication tools', noun: 'communication tools' },
  { value: ToolGroup.Content, label: 'Content platforms', noun: 'content platforms' },
  { value: ToolGroup.Interfaces, label: 'Interfaces', noun: 'interfaces' },
  { value: ToolGroup.AI, label: 'AI tools', noun: 'AI tools' },
];

export function getToolGroupNoun(group: ToolGroup): string {
  return TOOL_GROUP_OPTIONS.find((o) => o.value === group)!.noun;
}

export function getMaxTools(threshold: SupportThreshold, toolTotal: number): number {
  return threshold === 0 ? 0 : Math.ceil(threshold * toolTotal) - 1;
}

export function describeLeftOut(
  threshold: SupportThreshold,
  group: ToolGroup,
  toolTotal: number,
): string {
  const noun = getToolGroupNoun(group);
  const maxTools = getMaxTools(threshold, toolTotal);
  if (threshold === 0 && group === ToolGroup.All)
    return 'No keyboard, translation tool, operating system, documentation or AI model on this list supports them.';
  if (toolTotal === 1)
    return `The only ${noun.replace(/s$/, '')} on this list does not support them.`;
  if (maxTools === 0) return `None of the ${toolTotal} ${noun} on this list supports them.`;
  return `Each has at most ${maxTools} of the ${toolTotal} ${noun} on this list.`;
}
