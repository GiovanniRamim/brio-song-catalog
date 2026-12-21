export function readSessionValue<T>(
  key: string,
  fallback: T,
  isValid: (value: unknown) => value is T,
): T {
  const serialized = sessionStorage.getItem(key);
  if (serialized === null) {
    return fallback;
  }

  let value: unknown;
  try {
    value = JSON.parse(serialized);
  } catch {
    throw new Error(`Saved ${key} data is not valid JSON.`);
  }

  if (!isValid(value)) {
    throw new Error(`Saved ${key} data has an invalid format.`);
  }
  return value;
}

export function writeSessionValue<T>(key: string, value: T): void {
  sessionStorage.setItem(key, JSON.stringify(value));
}
