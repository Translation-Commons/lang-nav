import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { resolveCssColor } from '@features/map/maplibre/style/resolveCssColor';

describe('resolveCssColor', () => {
  // jsdom has no canvas, so these cover the path a browser without a 2D context takes.
  beforeAll(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    document.documentElement.style.removeProperty('--test-color');
  });

  it('resolves a CSS variable to the colour set on the page', () => {
    document.documentElement.style.setProperty('--test-color', '#ff0000');
    expect(resolveCssColor('var(--test-color)')).toBe('#ff0000');
  });

  it('reads a CSS variable again after the theme changes it', () => {
    document.documentElement.style.setProperty('--test-color', '#ff0000');
    resolveCssColor('var(--test-color)');
    document.documentElement.style.setProperty('--test-color', '#0000ff');
    expect(resolveCssColor('var(--test-color)')).toBe('#0000ff');
  });

  it('passes a hex colour through unchanged', () => {
    expect(resolveCssColor('#123456')).toBe('#123456');
  });
});
