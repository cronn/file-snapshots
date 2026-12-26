import type { NodeSnapshot } from "../types/snapshot";
import type { CompactNode } from "../utils/compact";
import { isElementOfRole, isUnnamed } from "../utils/compact";

import { removeNodes } from "./factories";

/**
 * Removes separators without name and content, e.g. `<hr>`
 *
 * @experimental
 *
 * @example
 * await expect(page).toMatchSemanticSnapshotFile({
 *   reducers: [removeEmptySeparators],
 * });
 */
export const removeEmptySeparators = removeNodes(isEmptySeparator);

function isEmptySeparator(snapshot: NodeSnapshot): boolean {
  const node = snapshot as CompactNode;
  return (
    isElementOfRole(node, "separator") &&
    isUnnamed(node) &&
    node.children.length === 0
  );
}
