import { afterEach, beforeAll, beforeEach, describe, expect, it, Mock, vi } from 'vitest';

import { resolveCssColor } from '@features/map/maplibre/style/resolveCssColor';

// A stand-in 2D context that, like a real one, ignores a fillStyle it can't parse. It only
// paints black, white and transparent, which is all these tests draw.
function createParsingContext() {
  let fillStyle = '#000000';
  let pixel = [0, 0, 0, 0];
  return {
    clearRect: () => (pixel = [0, 0, 0, 0]),
    fillRect: () => {
      if (fillStyle === '#000000') pixel = [0, 0, 0, 255];
      if (fillStyle === '#ffffff') pixel = [255, 255, 255, 255];
    },
    getImageData: () => ({ data: new Uint8ClampedArray(pixel) }),
    get fillStyle() {
      return fillStyle;
    },
    set fillStyle(value: string) {
      if (/^(#|rgb|hsl|transparent$)/.test(value)) fillStyle = value;
    },
  };
}

describe('resolveCssColor warnings', () => {
  let warn: Mock;

  beforeAll(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      createParsingContext() as unknown as CanvasRenderingContext2D,
    );
  });

  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {}) as unknown as Mock;
  });

  afterEach(() => warn.mockRestore());

  it('warns about a colour the canvas cannot parse', () => {
    resolveCssColor('not-a-colour');
    expect(warn).toHaveBeenCalledWith('[map]', 'could not read the colour', 'not-a-colour');
  });

  it('warns only once per colour', () => {
    resolveCssColor('still-not-a-colour');
    resolveCssColor('still-not-a-colour');
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('warns about a CSS variable the page does not set', () => {
    resolveCssColor('var(--unset-color)');
    expect(warn).toHaveBeenCalledWith('[map]', 'could not read the colour', 'var(--unset-color)');
  });

  // Otherwise the last colour tried while parsing, white, would be drawn and remembered.
  it('draws a colour it cannot parse as transparent', () => {
    expect(resolveCssColor('nope')).toBe('rgba(0, 0, 0, 0.000)');
  });

  it("doesn't mistake black for a colour it cannot parse", () => {
    expect(resolveCssColor('#000000')).toBe('rgba(0, 0, 0, 1.000)');
    expect(resolveCssColor('#ffffff')).toBe('rgba(255, 255, 255, 1.000)');
    expect(warn).not.toHaveBeenCalled();
  });

  it("doesn't warn about a colour that is meant to be transparent", () => {
    resolveCssColor('transparent');
    resolveCssColor('rgba(0, 0, 0, 0)');
    expect(warn).not.toHaveBeenCalled();
  });
});
