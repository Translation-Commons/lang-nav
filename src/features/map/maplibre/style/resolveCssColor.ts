// Gradients put unrounded numbers in their colours, so nearly every value is a new key.
const MAX_REMEMBERED_COLORS = 2000;
const resolvedColors = new Map<string, string>();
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
  const cached = resolvedColors.get(color);
  if (cached) return cached;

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
  const resolved = `rgba(${red}, ${green}, ${blue}, ${(alpha / 255).toFixed(3)})`;

  // Every dot resolves its colour, so remember literal colours. Variables change with the theme,
  // and a transparent result may be a colour that failed to parse, so those are read every time.
  if (!variableName && alpha > 0) {
    if (resolvedColors.size >= MAX_REMEMBERED_COLORS) resolvedColors.clear();
    resolvedColors.set(color, resolved);
  }
  return resolved;
}
