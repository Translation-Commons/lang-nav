// Gradients put unrounded numbers in their colours, so nearly every value is a new key.
const MAX_REMEMBERED_COLORS = 2000;
const resolvedColors = new Map<string, string>();
const warnedColors = new Set<string>();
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

  if (!value) warnOnce(color);
  const context = getCanvasContext();
  if (!context || !value) return value || color;

  context.clearRect(0, 0, 1, 1);
  if (!canParse(context, value)) {
    warnOnce(color);
    context.fillStyle = 'transparent';
  }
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

// A canvas ignores a fillStyle it can't parse, so a colour that reads back differently after two
// different starting fills was ignored.
function canParse(context: CanvasRenderingContext2D, value: string): boolean {
  context.fillStyle = '#000000';
  context.fillStyle = value;
  const afterBlack = context.fillStyle;
  context.fillStyle = '#ffffff';
  context.fillStyle = value;
  return context.fillStyle === afterBlack;
}

// An unset or unparsed colour otherwise fails quietly and looks like missing data.
function warnOnce(color: string) {
  if (warnedColors.has(color)) return;
  warnedColors.add(color);
  console.warn('[map]', 'could not read the colour', color);
}
