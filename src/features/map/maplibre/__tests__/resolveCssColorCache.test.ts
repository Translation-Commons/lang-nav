import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { resolveCssColor } from '@features/map/maplibre/style/resolveCssColor';

// A stand-in 2D context that "paints" whatever pixel the test sets, and counts the reads.
const pixel = { data: new Uint8ClampedArray([255, 0, 0, 255]) };
const getImageData = vi.fn(() => pixel);
const fakeContext = { clearRect: vi.fn(), fillRect: vi.fn(), fillStyle: '', getImageData };

describe('resolveCssColor with a canvas', () => {
  beforeAll(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      fakeContext as unknown as CanvasRenderingContext2D,
    );
  });

  beforeEach(() => {
    getImageData.mockClear();
    pixel.data = new Uint8ClampedArray([255, 0, 0, 255]);
  });

  it('converts a colour to rgba()', () => {
    expect(resolveCssColor('hsl(0, 100%, 50%)')).toBe('rgba(255, 0, 0, 1.000)');
  });

  it('reads the canvas only once for a literal colour used many times', () => {
    resolveCssColor('#ff0000');
    resolveCssColor('#ff0000');
    expect(getImageData).toHaveBeenCalledTimes(1);
  });

  it('reads a CSS variable every time, since the theme can change it', () => {
    document.documentElement.style.setProperty('--test-color', '#ff0000');
    resolveCssColor('var(--test-color)');
    resolveCssColor('var(--test-color)');
    expect(getImageData).toHaveBeenCalledTimes(2);
  });

  it('forgets remembered colours once it holds a few thousand', () => {
    resolveCssColor('rgb(1, 2, 3)');
    for (let index = 0; index < 5000; index++) resolveCssColor(`hsl(${index / 100}, 50%, 50%)`);
    getImageData.mockClear();

    resolveCssColor('rgb(1, 2, 3)');

    expect(getImageData).toHaveBeenCalledTimes(1);
  });

  it("doesn't remember a colour the canvas couldn't parse", () => {
    pixel.data = new Uint8ClampedArray([0, 0, 0, 0]);
    resolveCssColor('not-a-colour');
    resolveCssColor('not-a-colour');
    expect(getImageData).toHaveBeenCalledTimes(2);
  });
});
