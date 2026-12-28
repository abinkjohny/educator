export const MAX_DSA_ARRAY_LENGTH = 16;
export const MIN_DSA_VALUE = -999;
export const MAX_DSA_VALUE = 999;

export interface ArrayPreset {
  readonly id: string;
  readonly label: string;
  readonly values: readonly number[];
  readonly defaultTarget: number;
}

export const DSA_PRESETS: readonly ArrayPreset[] = [
  {
    id: "classic",
    label: "Classic",
    values: [38, 12, 45, 7, 29, 19, 4],
    defaultTarget: 29,
  },
  {
    id: "nearly-sorted",
    label: "Nearly Sorted",
    values: [4, 11, 18, 25, 22, 34, 42],
    defaultTarget: 34,
  },
  {
    id: "reverse",
    label: "Reverse Sorted",
    values: [50, 40, 30, 20, 10, 5],
    defaultTarget: 20,
  },
  {
    id: "duplicates",
    label: "Duplicates",
    values: [15, 7, 15, 3, 7, 22, 7],
    defaultTarget: 15,
  },
  {
    id: "negatives",
    label: "Negatives",
    values: [-12, 9, -4, 0, 15, -20, 6],
    defaultTarget: -4,
  },
  {
    id: "single",
    label: "Single",
    values: [42],
    defaultTarget: 42,
  },
  {
    id: "empty",
    label: "Empty",
    values: [],
    defaultTarget: 10,
  },
] as const;

export type ParseResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: string };

/**
 * Safely parses a comma- or whitespace-separated list of integers for DSA labs.
 */
export function parseNumberArrayInput(raw: string): ParseResult<number[]> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: true, value: [] };
  }

  const tokens = trimmed.split(/[\s,]+/).filter(Boolean);
  if (tokens.length > MAX_DSA_ARRAY_LENGTH) {
    return {
      ok: false,
      error: `Enter at most ${MAX_DSA_ARRAY_LENGTH} numbers so traces stay readable.`,
    };
  }

  const values: number[] = [];
  for (const token of tokens) {
    if (!/^-?\d+$/.test(token)) {
      return {
        ok: false,
        error: `"${token}" is not a valid integer. Use whole numbers separated by commas or spaces.`,
      };
    }
    const parsed = Number(token);
    if (!Number.isSafeInteger(parsed) || parsed < MIN_DSA_VALUE || parsed > MAX_DSA_VALUE) {
      return {
        ok: false,
        error: `Values must be integers between ${MIN_DSA_VALUE} and ${MAX_DSA_VALUE}.`,
      };
    }
    values.push(parsed);
  }

  return { ok: true, value: values };
}

export function parseTargetInput(raw: string): ParseResult<number> {
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) {
    return {
      ok: false,
      error: "Target must be a whole number (integer).",
    };
  }
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < MIN_DSA_VALUE || parsed > MAX_DSA_VALUE) {
    return {
      ok: false,
      error: `Target must be between ${MIN_DSA_VALUE} and ${MAX_DSA_VALUE}.`,
    };
  }
  return { ok: true, value: parsed };
}

export function isSortedAscending(values: readonly number[]): boolean {
  for (let i = 1; i < values.length; i += 1) {
    if (values[i] < values[i - 1]) {
      return false;
    }
  }
  return true;
}
