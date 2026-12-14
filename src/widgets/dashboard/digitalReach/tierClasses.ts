import { DigitalSupportTier } from '@entities/tech/digitalSupport/DigitalSupportTypes';

export const TIER_TEXT_CLASS: Record<DigitalSupportTier, string> = {
  [DigitalSupportTier.Communication]: 'text-blue',
  [DigitalSupportTier.Content]: 'text-orange',
  [DigitalSupportTier.Interfaces]: 'text-green',
};

export const TIER_DOT_CLASS: Record<DigitalSupportTier, string> = {
  [DigitalSupportTier.Communication]: 'bg-blue',
  [DigitalSupportTier.Content]: 'bg-orange',
  [DigitalSupportTier.Interfaces]: 'bg-green',
};
