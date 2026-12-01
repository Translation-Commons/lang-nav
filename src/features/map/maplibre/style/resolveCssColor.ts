let canvasContext: CanvasRenderingContext2D | null | undefined;

function getCanvasContext() {
  if (canvasContext === undefined) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    canvasContext = canvas.getContext('2d', { willReadFrequently: true });
  }
  return canvasContext;
}

// MapLibre only parses hex, rgb(), hsl() and named colours, not var() or newer CSS colour
// functions, so round-trip the colour through a 1px canvas to get rgba().
export function resolveCssColor(color: string): string {
  const variableName = color.match(/^var\((--[\w-]+)\)$/)?.[1];
  const value = variableName
    ? getComputedStyle(document.documentElement).getPropertyValue(variableName).trim()
    : color;

  const context = getCanvasContext();
  if (!context || !value) return value || color;

  context.clearRect(0, 0, 1, 1);
  // A colour the canvas can't parse is ignored, leaving this transparent fill in place.
  context.fillStyle = 'transparent';
  context.fillStyle = value;
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
  return `rgba(${red}, ${green}, ${blue}, ${(alpha / 255).toFixed(3)})`;
}
