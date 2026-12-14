import { useEffect, useState } from 'react';

import usePageParams from '@features/params/usePageParams';

import { DigitalSupportTier } from '@entities/tech/digitalSupport/DigitalSupportTypes';

const TIER_COLOR_VARS: Record<DigitalSupportTier, string> = {
  [DigitalSupportTier.Communication]: '--blue',
  [DigitalSupportTier.Content]: '--orange',
  [DigitalSupportTier.Interfaces]: '--green',
};

export type ThemeTokens = {
  foreground: string;
  mutedForeground: string;
  track: string;
  font: string;
  tiers: Record<DigitalSupportTier, string>;
};

function readThemeTokens(): ThemeTokens {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => style.getPropertyValue(name).trim();
  return {
    foreground: token('--foreground'),
    mutedForeground: token('--muted-foreground'),
    track: token('--muted'),
    font: getComputedStyle(document.body).fontFamily,
    tiers: {
      [DigitalSupportTier.Communication]: token(TIER_COLOR_VARS[DigitalSupportTier.Communication]),
      [DigitalSupportTier.Content]: token(TIER_COLOR_VARS[DigitalSupportTier.Content]),
      [DigitalSupportTier.Interfaces]: token(TIER_COLOR_VARS[DigitalSupportTier.Interfaces]),
    },
  };
}

export function useThemeTokens(): ThemeTokens {
  const { pageBrightness } = usePageParams().brightness;
  const [tokens, setTokens] = useState(readThemeTokens);
  useEffect(() => {
    // The theme class changes after this effect runs, so read on the next frame.
    const frame = requestAnimationFrame(() => setTokens(readThemeTokens()));
    return () => cancelAnimationFrame(frame);
  }, [pageBrightness]);
  return tokens;
}
