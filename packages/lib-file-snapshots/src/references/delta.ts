import { OMIT_HEADERS, applyPatch, formatPatch, structuredPatch } from "diff";

export const DELTA_FILE_EXTENSION = "diff";

const DELTA_CONTEXT_LINES = 2;

const DELTA_HEADER_REGEXP = /^--- (?<base>.+)\n\+\+\+ (?<self>.+)\n/;

interface CreateDeltaParams {
  baseFileName: string;
  fileName: string;
  base: string;
  value: string;
}

/**
 * Creates a unified diff of `value` against `base`, which contains no hunks if both are equal
 */
export function createDelta(params: CreateDeltaParams): string {
  const { baseFileName, fileName, base, value } = params;
  const patch = structuredPatch(
    baseFileName,
    fileName,
    base,
    value,
    undefined,
    undefined,
    { context: DELTA_CONTEXT_LINES },
  );

  // file headers are written manually, since `formatPatch` escapes non-ASCII characters in file names
  const fileHeaders = `--- ${baseFileName}\n+++ ${fileName}\n`;
  const hunks = patch.hunks.length > 0 ? formatPatch(patch, OMIT_HEADERS) : "";
  return `${fileHeaders}${hunks}`;
}

interface ParsedDelta {
  baseFileName: string;
  fileName: string;
  hunks: string;
}

export function parseDelta(delta: string): ParsedDelta {
  const match = DELTA_HEADER_REGEXP.exec(delta);
  const { base, self } = match?.groups ?? {};
  if (match === null || base === undefined || self === undefined) {
    throw new Error("Invalid delta snapshot: missing file headers.");
  }

  return {
    baseFileName: base,
    fileName: self,
    hunks: delta.slice(match[0].length),
  };
}

/**
 * Applies the hunks of a delta to its base. Hunks are also applied when the lines of the base have shifted.
 *
 * @return {string | undefined} The patched value, or `undefined` if the delta does not apply to `base`
 */
export function applyDelta(base: string, hunks: string): string | undefined {
  if (hunks.length === 0) {
    return base;
  }

  const patchedValue = applyPatch(base, hunks);
  return patchedValue === false ? undefined : patchedValue;
}
