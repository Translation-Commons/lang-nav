type TestFeature = { properties: Record<string, unknown>; state?: Record<string, unknown> };

// Evaluates the few MapLibre expression operators the map's layers use, so tests can check what
// a dot would actually be drawn with instead of comparing expression arrays.
export function evaluateExpression(expression: unknown, feature: TestFeature): unknown {
  if (!Array.isArray(expression)) return expression;
  const [operator, ...args] = expression;
  const value = (arg: unknown) => evaluateExpression(arg, feature);
  switch (operator) {
    case 'get':
      return feature.properties[args[0]];
    case 'feature-state':
      return feature.state?.[args[0]];
    case 'literal':
      return args[0];
    case 'boolean':
      return typeof value(args[0]) === 'boolean' ? value(args[0]) : value(args[1]);
    case 'case':
      for (let index = 0; index < args.length - 1; index += 2) {
        if (value(args[index])) return value(args[index + 1]);
      }
      return value(args[args.length - 1]);
    case '*':
      return args.reduce((product: number, arg) => product * Number(value(arg)), 1);
    case '>=':
      return Number(value(args[0])) >= Number(value(args[1]));
    case '!=':
      return value(args[0]) !== value(args[1]);
    case 'all':
      return args.every((arg) => value(arg));
    case 'any':
      return args.some((arg) => value(arg));
    case 'in':
      return (value(args[1]) as unknown[]).includes(value(args[0]));
    default:
      throw new Error(`evaluateExpression doesn't support "${operator}"`);
  }
}
