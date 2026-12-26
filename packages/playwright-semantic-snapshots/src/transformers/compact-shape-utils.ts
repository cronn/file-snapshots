import type { ElementRole } from "../types/role";
import type { GenericElementSnapshot, NodeSnapshot } from "../types/snapshot";
import type { SnapshotTransformerContext } from "../types/transformer";
import { attributesOf, hasNoAttributes, isUnnamed } from "../utils/compact";

/** Suffix distinguishing repeated keys, reserved so that keys remain unambiguous */
const RESERVED_KEY_SUFFIX = / #\d+$/;

/**
 * Transforms the content of a list item or definition into a single value.
 * Content with multiple children keeps its role to avoid nested arrays.
 */
export function transformContent(
  children: Array<NodeSnapshot>,
  role: ElementRole,
  context: SnapshotTransformerContext,
): unknown {
  const [singleChild] = children;

  if (singleChild === undefined) {
    return "";
  }

  if (children.length === 1) {
    return context.transform(singleChild);
  }

  return { [role]: children.map((child) => context.transform(child)) };
}

/**
 * Creates unique keys by appending ` #2`, ` #3` etc. to repeated keys.
 *
 * Returns `undefined` when a key is empty or already ends with the reserved
 * suffix, so that every key in a snapshot can be traced back to the page.
 */
export function uniqueKeys(keys: Array<string>): Array<string> | undefined {
  if (keys.some((key) => key === "" || RESERVED_KEY_SUFFIX.test(key))) {
    return undefined;
  }

  const occurrences = new Map<string, number>();

  return keys.map((key) => {
    const occurrence = (occurrences.get(key) ?? 0) + 1;
    occurrences.set(key, occurrence);
    return occurrence === 1 ? key : `${key} #${occurrence}`;
  });
}

export function isPlainElement(element: GenericElementSnapshot): boolean {
  return isUnnamed(element) && hasNoAttributes(attributesOf(element));
}
