import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, Mock, vi } from 'vitest';

import useMapThemeColors from '@features/map/maplibre/style/useMapThemeColors';
import usePageParams from '@features/params/usePageParams';

import { PageBrightness } from '@shared/hooks/usePageBrightness';

import { createMockUsePageParams } from '@tests/MockPageParams.test';

vi.mock('@features/params/usePageParams', () => ({ default: vi.fn() }));

const THEME_VARIABLES = [
  '--color-primary',
  '--color-secondary',
  '--color-foreground',
  '--color-card',
  '--color-map-land',
];

function setTheme(pageBrightness: PageBrightness, background: string) {
  document.documentElement.style.setProperty('--color-background', background);
  (usePageParams as Mock).mockReturnValue(
    createMockUsePageParams({
      brightness: { preference: pageBrightness, setPreference: () => {}, pageBrightness },
    }),
  );
}

// The hook reads colours a frame after rendering; running that frame inside act() lets React apply
// the result before the test looks at it.
function waitForNextFrame() {
  return act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
}

describe('useMapThemeColors', () => {
  beforeAll(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  // Every colour the hook reads is set, so none of them should warn.
  beforeEach(() => {
    vi.spyOn(console, 'warn');
    THEME_VARIABLES.forEach((name) => document.documentElement.style.setProperty(name, '#808080'));
    setTheme('light', '#ffffff');
  });

  afterEach(() => {
    expect(console.warn).not.toHaveBeenCalled();
    vi.mocked(console.warn).mockRestore();
    ['--color-background', ...THEME_VARIABLES].forEach((name) =>
      document.documentElement.style.removeProperty(name),
    );
  });

  it('starts with the colours of the current theme', () => {
    const { result } = renderHook(() => useMapThemeColors());
    expect(result.current.ocean).toBe('#ffffff');
  });

  it('reads the button and text colours from the theme', () => {
    const style = document.documentElement.style;
    style.setProperty('--color-primary', '#007bff');
    style.setProperty('--color-secondary', '#cccccc');
    style.setProperty('--color-foreground', '#171717');
    // With no canvas in the test, the colour comes back as written.
    style.setProperty('--color-card', 'card-colour');

    const { result } = renderHook(() => useMapThemeColors());

    expect(result.current).toMatchObject({
      primary: '#007bff',
      secondary: '#cccccc',
      text: '#171717',
      card: 'card-colour',
    });
  });

  // Light and dark land both come from the theme, so they can't drift apart.
  it('reads the land colour from the theme', () => {
    document.documentElement.style.setProperty('--color-map-land', 'map-land-colour');
    const { result } = renderHook(() => useMapThemeColors());
    expect(result.current.land).toBe('map-land-colour');
  });

  it('recolours the ocean when the theme switches to dark', async () => {
    const { result, rerender } = renderHook(() => useMapThemeColors());
    await waitForNextFrame();

    setTheme('dark', '#000000');
    rerender();
    await waitForNextFrame();

    expect(result.current.ocean).toBe('#000000');
  });

  it('keeps the same colours object when the colours read back unchanged', async () => {
    const { result, rerender } = renderHook(() => useMapThemeColors());
    const first = result.current;

    await waitForNextFrame();
    rerender();

    expect(result.current).toBe(first);
  });
});
