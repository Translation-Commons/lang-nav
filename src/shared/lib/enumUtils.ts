type NumericEnum = Record<string, string | number>;

export function getNumericEnumValues<T extends NumericEnum>(
  enumObj: T,
): Extract<T[keyof T], number>[] {
  return Object.values(enumObj).filter(
    (value): value is Extract<T[keyof T], number> => typeof value === 'number',
  );
}
