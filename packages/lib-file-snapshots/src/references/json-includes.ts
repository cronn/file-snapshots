import type { SnapshotInclude } from "../types/reference";
import { isArray, isPlainObject, isString } from "../utils/guards";
import { createRecord } from "../utils/record";

const INCLUDE_PLACEHOLDER_KEY = "$include";

interface ParsedInclude {
  id: string;
  comparisonKey: string;
}

/**
 * Replaces every subtree equal to an included snapshot with `{ "$include": id }`.
 * Larger subtrees take precedence over their children, includes are matched in the given order.
 * Empty arrays and objects are never replaced.
 */
export function replaceJsonIncludes(
  value: unknown,
  includes: Array<SnapshotInclude>,
): unknown {
  const parsedIncludes = includes
    .map(parseInclude)
    .filter((include) => include !== undefined);
  return new JsonIncludeReplacer(parsedIncludes).replace(value);
}

function parseInclude(include: SnapshotInclude): ParsedInclude | undefined {
  let includedValue: unknown;

  try {
    includedValue = JSON.parse(include.value);
  } catch {
    throw new Error(
      `Included snapshot '${include.id}' does not contain valid JSON.`,
    );
  }

  if (isEmptyContainer(includedValue)) {
    return undefined;
  }

  return {
    id: include.id,
    comparisonKey: JSON.stringify(includedValue),
  };
}

function isEmptyContainer(value: unknown): boolean {
  return (
    (isArray(value) && value.length === 0) ||
    (isPlainObject(value) && Object.keys(value).length === 0)
  );
}

class JsonIncludeReplacer {
  private readonly includes: Array<ParsedInclude>;

  public constructor(includes: Array<ParsedInclude>) {
    this.includes = includes;
  }

  public replace(value: unknown): unknown {
    const matchingInclude = this.findMatchingInclude(value);
    if (matchingInclude !== undefined) {
      return createPlaceholder(matchingInclude.id);
    }

    if (isArray(value)) {
      return this.replaceInArray(value);
    }

    if (isPlainObject(value)) {
      return this.replaceInObject(value);
    }

    return value;
  }

  private replaceInArray(value: Array<unknown>): Array<unknown> {
    return value.map((item) => this.replace(item));
  }

  private replaceInObject(value: Record<string, unknown>): unknown {
    const replacedObject = createRecord();

    for (const [key, propertyValue] of Object.entries(value)) {
      replacedObject[key] = this.replace(propertyValue);
    }

    return replacedObject;
  }

  private findMatchingInclude(value: unknown): ParsedInclude | undefined {
    const comparisonKey = JSON.stringify(value);
    return this.includes.find(
      (include) => include.comparisonKey === comparisonKey,
    );
  }
}

function createPlaceholder(id: string): Record<string, string> {
  return { [INCLUDE_PLACEHOLDER_KEY]: id };
}

/**
 * Finds the IDs of all placeholders of included snapshots
 */
export function findJsonIncludes(value: unknown): Array<string> {
  if (isArray(value)) {
    return value.flatMap(findJsonIncludes);
  }

  if (!isPlainObject(value)) {
    return [];
  }

  const placeholderId = value[INCLUDE_PLACEHOLDER_KEY];
  if (Object.keys(value).length === 1 && isString(placeholderId)) {
    return [placeholderId];
  }

  return Object.values(value).flatMap(findJsonIncludes);
}
